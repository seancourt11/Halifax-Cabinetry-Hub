import process from "node:process";
import nodemailer, { type Transporter } from "nodemailer";
import { z } from "zod";
import {
  CHARITY_NOTE,
  ENTRY_NEEDS_DETAIL,
  FILES_NOT_ACCEPTED,
  HOLIDAY_MAX_FILES,
  HOLIDAY_RATE_NAMESPACE,
  HOLIDAY_TIER_IDS,
  LIMITS,
  SALE_CLOSED_MESSAGE,
  formatDollars,
  saleIsOpen,
  tierById,
} from "../data/holiday-certificates.ts";
import { readContactForm, type MailAttachment } from "./contact-attachments.ts";
import {
  RATE_LIMIT_MESSAGE,
  TURNSTILE_REJECT_MESSAGE,
  clientIpFromHeaders,
  resolveMailCc,
  spamReason,
} from "./contact-guard.ts";
import {
  hostedCheckoutForTier,
  safeCheckoutRedirect,
  type HostedCheckout,
} from "./holiday-checkout.ts";
import { holidayByteError, holidayBytesMatch } from "./holiday-file-sniff.ts";

/**
 * Server handlers for the holiday certificate preview.
 * Files are attached to the staff email only. They are not written to disk,
 * object storage, or any public URL.
 *
 * Do not import this module from a page or component.
 */

const MAIL_FAILURE = "Something went wrong sending your request. Please try again or call us.";
const MAIL_UNCONFIGURED = "Email is not configured on the server yet. Please call us.";

function cleanName(value: string) {
  let out = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    out += code < 32 || code === 127 ? " " : char;
  }
  return out.replace(/\s+/g, " ").trim();
}

function cleanAddress(value: string) {
  let out = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (char === "\n" || char === "\r") out += char;
    else if (code >= 32 && code !== 127) out += char;
  }
  return out.trim();
}

const nameSchema = z
  .string()
  .trim()
  .min(1, "Please enter your name.")
  .max(LIMITS.name, "Name must be under 100 characters.")
  .transform(cleanName)
  .refine((value) => /[\p{L}\p{N}]/u.test(value), "Please enter your name.");

const phoneSchema = z
  .string()
  .trim()
  .min(1, "Please enter a phone number.")
  .max(LIMITS.phone, "Phone must be under 30 characters.")
  .refine((value) => {
    if (!/^[0-9+().\-\s]+$/.test(value)) return false;
    const digits = value.replace(/\D/g, "").length;
    return digits >= LIMITS.phoneMinDigits && digits <= LIMITS.phoneMaxDigits;
  }, "Enter a phone number we can call.");

const addressSchema = z
  .string()
  .trim()
  .min(LIMITS.addressMin, "Enter a mailing address.")
  .max(LIMITS.address, "Mailing address must be under 400 characters.")
  .transform(cleanAddress);

const yesSchema = (message: string) =>
  z
    .string({ required_error: message, invalid_type_error: message })
    .trim()
    .refine((value) => value === "yes", message);

const buySchema = z.object({
  tier: z.enum(HOLIDAY_TIER_IDS, {
    required_error: "Choose a certificate.",
    invalid_type_error: "Choose a certificate.",
    message: "Choose a certificate.",
  }),
  name: nameSchema,
  email: z
    .string()
    .trim()
    .email("Please enter a valid email.")
    .max(LIMITS.email, "Email must be under 255 characters."),
  phone: phoneSchema,
  address: addressSchema,
  contactConsent: yesSchema("Consent to be contacted about this request is required."),
});

const entrySchema = z.object({
  name: nameSchema,
  email: z
    .string()
    .trim()
    .email("Please enter a valid email.")
    .max(LIMITS.email, "Email must be under 255 characters."),
  phone: phoneSchema,
  address: addressSchema,
  description: z
    .string()
    .trim()
    .max(LIMITS.description, "Description must be under 1500 characters.")
    .default(""),
  homeowner: yesSchema("Confirm you are the homeowner, or have the homeowner's permission."),
  age19: yesSchema("Confirm you are 19 or older."),
  contactConsent: yesSchema("Consent to be contacted about this entry is required."),
  marketingOptIn: z
    .string()
    .trim()
    .max(8)
    .optional()
    .default("")
    .refine((value) => value === "" || value === "yes", "Marketing choice was not understood."),
});

export type HolidayOutboundMail = {
  subject: string;
  text: string;
  replyTo: string;
  attachments: Array<MailAttachment & { contentDisposition: "attachment" }>;
};

export type HolidayHandlerDeps = {
  now?: number;
  sendMail?: (message: HolidayOutboundMail) => Promise<void>;
  rateLimit?: (ip: string) => Promise<boolean>;
  verifyHuman?: (token: string, ip: string | null) => Promise<boolean>;
  checkout?: (tierId: string) => HostedCheckout;
};

type ReadyDeps = {
  now: number;
  sendMail: (message: HolidayOutboundMail) => Promise<void>;
  rateLimit: (ip: string) => Promise<boolean>;
  verifyHuman: (token: string, ip: string | null) => Promise<boolean>;
  checkout: (tierId: string) => HostedCheckout;
};

let transporter: Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

function headerSafe(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

async function sendHolidayMail(message: HolidayOutboundMail) {
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  if (!from) {
    console.error("Holiday certificate email not sent: SMTP_USER/MAIL_FROM is not configured.");
    throw new Error("mail-not-configured");
  }
  await getTransporter().sendMail({
    to: process.env.MAIL_TO || "info@hempstonhome.com",
    cc: resolveMailCc(),
    from: headerSafe(from),
    replyTo: headerSafe(message.replyTo),
    subject: headerSafe(message.subject),
    text: message.text,
    attachments: message.attachments,
  });
}

async function defaultRateLimit(ip: string) {
  const { consumeContactRateLimit } = await import("./contact-rate-limit.ts");
  return consumeContactRateLimit(ip, Date.now(), HOLIDAY_RATE_NAMESPACE);
}

async function defaultVerifyHuman(token: string, ip: string | null) {
  const { verifyTurnstile } = await import("./turnstile.server.ts");
  return verifyTurnstile(token.slice(0, 4096), ip);
}

function resolveDeps(deps: HolidayHandlerDeps): ReadyDeps {
  return {
    now: deps.now ?? Date.now(),
    sendMail: deps.sendMail ?? sendHolidayMail,
    rateLimit: deps.rateLimit ?? defaultRateLimit,
    verifyHuman: deps.verifyHuman ?? defaultVerifyHuman,
    checkout: deps.checkout ?? hostedCheckoutForTier,
  };
}

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

function invalid(message: string) {
  return json({ ok: false, error: message }, 400);
}

async function readBody(request: Request) {
  try {
    return { ok: true as const, formData: await request.formData() };
  } catch {
    return { ok: false as const, response: invalid("Invalid form submission.") };
  }
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid submission.";
}

async function screen(fields: Record<string, string>, request: Request, deps: ReadyDeps) {
  const spam = spamReason(fields, deps.now);
  const ip = clientIpFromHeaders(request.headers);
  let withinLimit = true;
  if (ip) {
    try {
      withinLimit = await deps.rateLimit(ip);
    } catch (error) {
      console.error("Holiday certificate rate limit failed open:", error);
      withinLimit = true;
    }
  }
  if (!withinLimit && !spam) {
    return json({ ok: false, error: RATE_LIMIT_MESSAGE }, 429);
  }
  if (spam) {
    console.info(`Dropped holiday certificate submission (spam signal: ${spam})`);
    return json({ ok: true });
  }

  let human = false;
  try {
    human = await deps.verifyHuman((fields["cf-turnstile-response"] ?? "").slice(0, 4096), ip);
  } catch (error) {
    console.error("Holiday certificate Turnstile check failed:", error);
    human = false;
  }
  if (!human) return invalid(TURNSTILE_REJECT_MESSAGE);
  return null;
}

function mailAttachments(attachments: MailAttachment[]): HolidayOutboundMail["attachments"] {
  return attachments.map((file) => ({
    filename: file.filename,
    content: file.content,
    contentType: file.contentType,
    contentDisposition: "attachment" as const,
  }));
}

async function deliver(message: HolidayOutboundMail, sendMail: ReadyDeps["sendMail"]) {
  try {
    await sendMail(message);
  } catch (error) {
    if (error instanceof Error && error.message === "mail-not-configured") {
      return json({ ok: false, error: MAIL_UNCONFIGURED }, 500);
    }
    console.error("Failed to send holiday certificate email:", error);
    return json({ ok: false, error: MAIL_FAILURE }, 500);
  }
  return null;
}

export async function handleHolidayBuy(request: Request, deps: HolidayHandlerDeps = {}) {
  if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405);
  const ready = resolveDeps(deps);
  const body = await readBody(request);
  if (!body.ok) return body.response;

  body.formData.set("formType", "consultation");
  const parsed = await readContactForm(body.formData);
  if (!parsed.ok) return invalid(parsed.error);
  if (parsed.attachments.length > 0) return invalid(FILES_NOT_ACCEPTED);

  const result = buySchema.safeParse(parsed.fields);
  if (!result.success) return invalid(firstIssue(result.error));

  const blocked = await screen(parsed.fields, request, ready);
  if (blocked) return blocked;
  if (!saleIsOpen(ready.now)) return invalid(SALE_CLOSED_MESSAGE);

  const data = result.data;
  const tier = tierById(data.tier);
  if (!tier) return invalid("Choose a certificate.");
  const checkout = safeCheckoutRedirect(ready.checkout(tier.id));

  const failure = await deliver(
    {
      subject: `Certificate request to buy: ${data.name}`,
      replyTo: data.email,
      attachments: [],
      text: [
        "Holiday kitchen certificate REQUEST TO BUY",
        "This is not a payment. No card was collected. No checkout was charged.",
        "Placeholder copy. Confirm the offer before taking any money.",
        "",
        `Tier id: ${tier.id}`,
        `Price: ${formatDollars(tier.price)}`,
        `Credit: ${tier.creditLabel}`,
        `Perks: ${tier.perks.join("; ")}`,
        `Prize draw included: ${tier.includesDraw ? "yes" : "no"}`,
        `Charity note: ${CHARITY_NOTE}`,
        `Hosted checkout: ${checkout.ready ? "redirect offered to the visitor" : "not configured"}`,
        "",
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone}`,
        "Mailing address:",
        data.address,
        "Consent to be contacted about this request: yes",
      ].join("\n"),
    },
    ready.sendMail,
  );
  if (failure) return failure;
  return json({ ok: true, checkout });
}

export async function handleHolidayEntry(request: Request, deps: HolidayHandlerDeps = {}) {
  if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405);
  const ready = resolveDeps(deps);
  const body = await readBody(request);
  if (!body.ok) return body.response;

  body.formData.set("formType", "consultation");
  const parsed = await readContactForm(body.formData);
  if (!parsed.ok) return invalid(parsed.error);
  if (parsed.attachments.length > HOLIDAY_MAX_FILES) {
    return invalid(`You can attach up to ${HOLIDAY_MAX_FILES} files.`);
  }
  for (const file of parsed.attachments) {
    if (!holidayBytesMatch(file.filename, file.content)) {
      return invalid(holidayByteError(file.filename));
    }
  }

  const result = entrySchema.safeParse(parsed.fields);
  if (!result.success) return invalid(firstIssue(result.error));
  const data = result.data;
  if (parsed.attachments.length === 0 && data.description.length < LIMITS.descriptionMin) {
    return invalid(ENTRY_NEEDS_DETAIL);
  }

  const blocked = await screen(parsed.fields, request, ready);
  if (blocked) return blocked;

  const failure = await deliver(
    {
      subject: `Certificate free entry: ${data.name}`,
      replyTo: data.email,
      attachments: mailAttachments(parsed.attachments),
      text: [
        "Holiday kitchen certificate FREE ENTRY (no purchase)",
        "Draw entry only. This is not an order and not a payment.",
        "Placeholder copy. Official rules are not published yet.",
        "",
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone}`,
        "Mailing address:",
        data.address,
        `Homeowner confirmation: yes`,
        `Age 19 or older: yes`,
        "Consent to be contacted about this entry: yes",
        `Optional marketing: ${data.marketingOptIn === "yes" ? "yes" : "no"}`,
        "",
        "Description:",
        data.description || "(none)",
        "",
        `Files attached to this email: ${parsed.attachments.length}`,
        "Files are not stored on the website and are not publicly listed.",
        "Placeholder for legal review: one file or a short description was required, not both.",
      ].join("\n"),
    },
    ready.sendMail,
  );
  if (failure) return failure;
  return json({ ok: true });
}
