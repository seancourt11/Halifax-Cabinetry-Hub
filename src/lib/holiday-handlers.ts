import process from "node:process";
import nodemailer, { type Transporter } from "nodemailer";
import { z } from "zod";
import {
  BUY_CONFIRMATION,
  CHARITY_BODY,
  FEED_NS_CREDIT_ENABLED,
  ENTRY_CLOSED_MESSAGE,
  ENTRY_CONFIRMATION,
  ENTRY_NEEDS_DETAIL,
  FILES_NOT_ACCEPTED,
  HOLIDAY_RATE_NAMESPACE,
  HOLIDAY_TIER_IDS,
  LIMITS,
  NS_ADDRESS_MESSAGE,
  SALE_CLOSED_MESSAGE,
  charityDollars,
  entriesAreOpen,
  formatDollars,
  isNovaScotia,
  isNovaScotiaPostal,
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
import { readPlanEntry } from "./holiday-plan-files.ts";
import { INSTAGRAM_URL } from "./site.ts";

/**
 * Server handlers for the hidden holiday certificate preview.
 * Plan files are attached to the staff email under random names. They are not
 * written to a public URL. Vercel Blob is not used because that SDK publishes
 * public files. HOLIDAY_PLAN_BLOB_TOKEN is reserved for a future private store
 * and must not be committed.
 *
 * Do not import this module from a page or component.
 */

const MAIL_FAILURE = "Something went wrong sending your request. Please try again or call us.";
const MAIL_UNCONFIGURED = "Email is not configured on the server yet. Please call us.";
const DRAW_TTL_SECONDS = 60 * 60 * 24 * 220;

export type DrawClaim = "new" | "duplicate" | "unchecked";

function cleanName(value: string) {
  let out = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    out += code < 32 || code === 127 ? " " : char;
  }
  return out.replace(/\s+/g, " ").trim();
}

function cleanLine(value: string) {
  let out = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code >= 32 && code !== 127) out += char;
  }
  return out.replace(/\s+/g, " ").trim();
}

function cleanNote(value: string) {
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

const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email.")
  .max(LIMITS.email, "Email must be under 255 characters.");

const optionalYes = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine((value) => value === "" || value === "yes", "That choice was not understood.");

const addressShape = {
  street: z
    .string()
    .trim()
    .min(3, "Enter a street address.")
    .max(LIMITS.street, "Street address must be under 120 characters.")
    .transform(cleanLine),
  city: z
    .string()
    .trim()
    .min(2, "Enter a city.")
    .max(LIMITS.city, "City must be under 80 characters.")
    .transform(cleanLine),
  province: z
    .string()
    .trim()
    .min(2, "Enter a province.")
    .max(LIMITS.province, "Province must be under 40 characters.")
    .transform(cleanLine),
  postal: z
    .string()
    .trim()
    .min(3, "Enter a postal code.")
    .max(LIMITS.postal, "Postal code must be under 10 characters.")
    .transform(cleanLine),
};

const buySchema = z
  .object({
    tier: z.enum(HOLIDAY_TIER_IDS, {
      required_error: "Choose a certificate.",
      invalid_type_error: "Choose a certificate.",
      message: "Choose a certificate.",
    }),
    quantity: z
      .string()
      .trim()
      .regex(/^[1-5]$/, "Choose a quantity from 1 to 5."),
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    ...addressShape,
    givingGift: optionalYes,
    recipientName: z.string().trim().max(LIMITS.name).optional().default("").transform(cleanName),
    recipientEmail: z.string().trim().max(LIMITS.email).optional().default(""),
    giftMessage: z
      .string()
      .trim()
      .max(LIMITS.giftMessage, "Gift message must be under 200 characters.")
      .optional()
      .default("")
      .transform(cleanNote),
    drawEntry: optionalYes,
    contactConsent: z
      .string({
        required_error: "Consent to be contacted about this request is required.",
        invalid_type_error: "Consent to be contacted about this request is required.",
      })
      .trim()
      .refine(
        (value) => value === "yes",
        "Consent to be contacted about this request is required.",
      ),
  })
  .superRefine((data, ctx) => {
    if (data.givingGift === "yes" && data.recipientName.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["recipientName"],
        message: "Enter the recipient's name.",
      });
    }
    if (data.givingGift === "yes" && data.recipientEmail.length > 0) {
      const email = emailSchema.safeParse(data.recipientEmail);
      if (!email.success) {
        ctx.addIssue({
          code: "custom",
          path: ["recipientEmail"],
          message: "Enter a valid recipient email, or leave it blank.",
        });
      }
    }
    if (data.drawEntry === "yes") {
      const tier = tierById(data.tier);
      if (!tier?.includesDraw) {
        ctx.addIssue({
          code: "custom",
          path: ["drawEntry"],
          message: "That certificate does not include a prize draw entry.",
        });
      } else if (!isNovaScotia(data.province) || !isNovaScotiaPostal(data.postal)) {
        ctx.addIssue({
          code: "custom",
          path: ["province"],
          message: NS_ADDRESS_MESSAGE,
        });
      }
    }
  });

const entrySchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    ...addressShape,
    description: z
      .string()
      .trim()
      .max(LIMITS.description, "Description must be under 1500 characters.")
      .default("")
      .transform(cleanNote),
    homeowner: z
      .string({
        required_error: "Confirm you own your home in Nova Scotia.",
        invalid_type_error: "Confirm you own your home in Nova Scotia.",
      })
      .trim()
      .refine((value) => value === "yes", "Confirm you own your home in Nova Scotia."),
    age19: z
      .string({
        required_error: "Confirm you are 19 years of age or older.",
        invalid_type_error: "Confirm you are 19 years of age or older.",
      })
      .trim()
      .refine((value) => value === "yes", "Confirm you are 19 years of age or older."),
    contactConsent: z
      .string({
        required_error: "Consent to the contest rules is required.",
        invalid_type_error: "Consent to the contest rules is required.",
      })
      .trim()
      .refine((value) => value === "yes", "Consent to the contest rules is required."),
    marketingOptIn: optionalYes,
  })
  .superRefine((data, ctx) => {
    if (!isNovaScotia(data.province) || !isNovaScotiaPostal(data.postal)) {
      ctx.addIssue({ code: "custom", path: ["province"], message: NS_ADDRESS_MESSAGE });
    }
  });

export type HolidayOutboundMail = {
  to?: string;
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
  claimDraw?: (email: string, phone: string) => Promise<DrawClaim>;
};

type ReadyDeps = {
  now: number;
  sendMail: (message: HolidayOutboundMail) => Promise<void>;
  rateLimit: (ip: string) => Promise<boolean>;
  verifyHuman: (token: string, ip: string | null) => Promise<boolean>;
  checkout: (tierId: string) => HostedCheckout;
  claimDraw: (email: string, phone: string) => Promise<DrawClaim>;
};

const drawMemory = new Set<string>();
let transporter: Transporter | null = null;

function drawKeys(email: string, phone: string) {
  return [`email:${email.trim().toLowerCase()}`, `phone:${phone.replace(/\D/g, "")}`];
}

async function defaultClaimDraw(email: string, phone: string): Promise<DrawClaim> {
  const keys = drawKeys(email, phone);
  if (keys.some((key) => drawMemory.has(key))) return "duplicate";
  try {
    const { getCache } = await import("@vercel/functions");
    const cache = getCache({ namespace: "hempston-holiday-draw" });
    const found = await Promise.all(keys.map((key) => cache.get(key)));
    if (found.some((value) => value != null)) {
      for (const key of keys) drawMemory.add(key);
      return "duplicate";
    }
    await Promise.all(
      keys.map((key) => cache.set(key, { at: Date.now() }, { ttl: DRAW_TTL_SECONDS, name: key })),
    );
    for (const key of keys) drawMemory.add(key);
    return "new";
  } catch (error) {
    console.error("Holiday draw dedup failed open:", error);
    for (const key of keys) drawMemory.add(key);
    return "unchecked";
  }
}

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

function staffInbox() {
  return process.env.MAIL_TO || "info@hempstonhome.com";
}

async function sendHolidayMail(message: HolidayOutboundMail) {
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  if (!from) {
    console.error("Holiday certificate email not sent: SMTP_USER/MAIL_FROM is not configured.");
    throw new Error("mail-not-configured");
  }
  const toBuyer = Boolean(message.to);
  await getTransporter().sendMail({
    to: message.to || staffInbox(),
    cc: toBuyer ? undefined : resolveMailCc(),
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
    claimDraw: deps.claimDraw ?? defaultClaimDraw,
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

function addressLines(data: { street: string; city: string; province: string; postal: string }) {
  return [data.street, `${data.city}, ${data.province} ${data.postal}`];
}

const BONUS_MAIL = `One base entry per person, plus one Instagram Story bonus entry (two at most). Bonus: share the holiday Story from a public Instagram account and tag Hempston Home at ${INSTAGRAM_URL}. Instagram Stories only.`;

function drawNote(claim: DrawClaim) {
  if (claim === "duplicate") {
    return `Draw entry already on file for this email or phone. Count only one base entry. ${BONUS_MAIL}`;
  }
  if (claim === "unchecked") {
    return `Draw dedup could not be checked. Please look for another entry with this email or phone before counting a second base entry. ${BONUS_MAIL}`;
  }
  return `Draw entry recorded. ${BONUS_MAIL}`;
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
  const quantity = Number(data.quantity);
  const askedForDraw = tier.includesDraw && data.drawEntry === "yes";
  const drawOpen = entriesAreOpen(ready.now);
  const wantsDraw = askedForDraw && drawOpen;
  const claim = wantsDraw ? await ready.claimDraw(data.email, data.phone) : null;
  const drawLine = wantsDraw
    ? `Prize draw: ${drawNote(claim ?? "unchecked")} Winners will be drawn on Christmas Eve, December 24, 2026.`
    : askedForDraw
      ? "Prize draw: this request is after 12:00 PM (noon) AT on December 24, 2026, so it is not entered."
      : tier.includesDraw
        ? "Prize draw: eligibility box was not checked, so no entry was counted."
        : "Prize draw: this certificate does not include an entry.";
  const gift = data.givingGift === "yes";
  const charityEach = charityDollars(tier.price);

  const failure = await deliver(
    {
      subject: `Certificate request to buy: ${data.name}`,
      replyTo: data.email,
      attachments: [],
      text: [
        "Holiday Gift Certificates REQUEST TO BUY",
        "This is not a payment. No card was collected. No payment has been taken.",
        "",
        `Certificate: ${tier.name}`,
        `Tier id: ${tier.id}`,
        `Quantity: ${quantity}`,
        `Price each: ${formatDollars(tier.price)}`,
        `Price total: ${formatDollars(tier.price * quantity)}`,
        `Towards the kitchen, each: ${tier.towards}`,
        drawLine,
        FEED_NS_CREDIT_ENABLED ? `Charity: ${CHARITY_BODY}` : null,
        FEED_NS_CREDIT_ENABLED
          ? `Charity from the amount paid, each certificate: ${formatDollars(charityEach)}`
          : null,
        `Hosted checkout: ${checkout.ready ? "redirect offered to the visitor" : "not configured"}`,
        "",
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone}`,
        "Address:",
        ...addressLines(data),
        `Giving as a gift: ${gift ? "yes" : "no"}`,
        gift ? `Recipient name: ${data.recipientName}` : null,
        gift && data.recipientEmail ? `Recipient email: ${data.recipientEmail}` : null,
        gift && data.giftMessage ? `Gift message: ${data.giftMessage}` : null,
        "Consent to be contacted about this request: yes",
        "Inbox: info@hempstonhome.com until a different inbox is confirmed.",
      ]
        .filter((line): line is string => line !== null)
        .join("\n"),
    },
    ready.sendMail,
  );
  if (failure) return failure;

  try {
    await ready.sendMail({
      to: data.email,
      replyTo: staffInbox(),
      subject: `We have your ${tier.name} request`,
      attachments: [],
      text: [
        BUY_CONFIRMATION,
        "",
        `Certificate: ${tier.name}`,
        `Quantity: ${quantity}`,
        `Amount: ${formatDollars(tier.price)} each (${formatDollars(tier.price * quantity)} total).`,
        `Towards your kitchen: ${tier.towards}.`,
        drawLine,
        "No payment has been taken yet.",
        "",
        "Hempston Home",
        "(902) 442-0543",
        "info@hempstonhome.com",
      ].join("\n"),
    });
  } catch (error) {
    console.error("Holiday certificate auto-reply failed:", error);
  }

  return json({ ok: true, checkout });
}

export async function handleHolidayEntry(request: Request, deps: HolidayHandlerDeps = {}) {
  if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405);
  const ready = resolveDeps(deps);
  const body = await readBody(request);
  if (!body.ok) return body.response;

  const parsed = await readPlanEntry(body.formData);
  if (!parsed.ok) return invalid(parsed.error);

  const result = entrySchema.safeParse(parsed.fields);
  if (!result.success) return invalid(firstIssue(result.error));
  const data = result.data;
  if (parsed.plans.length === 0 && data.description.length < LIMITS.descriptionMin) {
    return invalid(ENTRY_NEEDS_DETAIL);
  }

  const blocked = await screen(parsed.fields, request, ready);
  if (blocked) return blocked;
  if (!entriesAreOpen(ready.now)) return invalid(ENTRY_CLOSED_MESSAGE);

  const claim = await ready.claimDraw(data.email, data.phone);

  const failure = await deliver(
    {
      subject: `New consultation request from ${headerSafe(data.name)} (holiday free entry)`,
      replyTo: data.email,
      attachments: mailAttachments(
        parsed.plans.map((plan) => ({
          filename: plan.storageName,
          content: plan.bytes,
          contentType: plan.contentType,
        })),
      ),
      text: [
        "Holiday Gift Certificates FREE ENTRY (no purchase)",
        "Sales lead: same inbox as consultation requests (info@hempstonhome.com).",
        "Draw entry only. This is not an order and not a payment.",
        drawNote(claim),
        ENTRY_CONFIRMATION,
        "The skill-testing question is asked of selected winners after the draw. It was not collected on this form.",
        "",
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone}`,
        "Address:",
        ...addressLines(data),
        "Owns a home in Nova Scotia: yes",
        "Age 19 or older: yes",
        "Consent to the contest rules: yes",
        `Optional marketing: ${data.marketingOptIn === "yes" ? "yes" : "no"}`,
        "",
        "Description:",
        data.description || "(none)",
        "",
        `Plans attached for staff only: ${parsed.plans.length}`,
        "No public URL. The attachment name is random. The browser file name is not trusted.",
        "Private object storage is not configured. HOLIDAY_PLAN_BLOB_TOKEN is unset and must not be committed. Vercel Blob is not used because it would publish a public URL.",
        ...parsed.plans.map((plan) => `Plan label: ${plan.label}; stored as: ${plan.storageName}`),
      ].join("\n"),
    },
    ready.sendMail,
  );
  if (failure) return failure;
  return json({ ok: true });
}
