import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFormProtection } from "@/components/form-protection";
import { safeCheckoutRedirect } from "@/lib/holiday-checkout";
import {
  BUY_CONFIRMATION,
  BUY_TERMS,
  HOLIDAY_BUY_API,
  HOLIDAY_GOLD,
  HOLIDAY_RULES_PATH,
  HOLIDAY_TIERS,
  HOLIDAY_TIER_IDS,
  LIMITS,
  META_DISCLAIMER,
  formatDollars,
  isNovaScotia,
  isNovaScotiaPostal,
  tierById,
} from "@/data/holiday-certificates";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/site";

const PROVINCES = [
  "Nova Scotia",
  "New Brunswick",
  "Prince Edward Island",
  "Newfoundland and Labrador",
  "Ontario",
  "Quebec",
  "Manitoba",
  "Saskatchewan",
  "Alberta",
  "British Columbia",
  "Yukon",
  "Northwest Territories",
  "Nunavut",
] as const;

const fieldClass = "rounded-none";

const schema = z
  .object({
    tier: z.enum(HOLIDAY_TIER_IDS, { message: "Choose a certificate." }),
    quantity: z
      .string()
      .trim()
      .regex(/^[1-5]$/, "Choose a quantity from 1 to 5."),
    name: z.string().trim().min(1, "Please enter your name.").max(LIMITS.name),
    email: z.string().trim().email("Please enter a valid email.").max(LIMITS.email),
    phone: z
      .string()
      .trim()
      .min(1, "Please enter a phone number.")
      .max(LIMITS.phone)
      .refine((value) => {
        if (!/^[0-9+().\-\s]+$/.test(value)) return false;
        const digits = value.replace(/\D/g, "").length;
        return digits >= LIMITS.phoneMinDigits && digits <= LIMITS.phoneMaxDigits;
      }, "Enter a phone number we can call."),
    street: z.string().trim().min(3, "Enter a street address.").max(LIMITS.street),
    city: z.string().trim().min(2, "Enter a city.").max(LIMITS.city),
    province: z.string().trim().min(2, "Enter a province."),
    postal: z.string().trim().min(3, "Enter a postal code.").max(LIMITS.postal),
    givingGift: z.string(),
    recipientName: z.string().trim().max(LIMITS.name),
    recipientEmail: z.string().trim().max(LIMITS.email),
    giftMessage: z
      .string()
      .trim()
      .max(LIMITS.giftMessage, "Gift message must be under 200 characters."),
    drawEntry: z.string(),
    contactConsent: z.literal("yes", {
      errorMap: () => ({ message: "Consent to be contacted about this request is required." }),
    }),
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
      const email = z.string().email().safeParse(data.recipientEmail);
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
          message: "The prize draw is open to Nova Scotia addresses only.",
        });
      }
    }
  });

type FormErrors = Partial<Record<string, string>>;

export function HolidayBuyForm() {
  const [tierId, setTierId] = useState("");
  const [givingGift, setGivingGift] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const protection = useFormProtection("light");
  const tier = tierById(tierId);

  useEffect(() => {
    if (submitError) errorRef.current?.focus();
  }, [submitError]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement)
        ?.value ?? "";
    const checked = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | null)?.checked ? "yes" : "";
    const data = {
      tier: tierId,
      quantity: value("quantity"),
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      street: value("street"),
      city: value("city"),
      province: value("province"),
      postal: value("postal"),
      givingGift: givingGift ? "yes" : "",
      recipientName: givingGift ? value("recipientName") : "",
      recipientEmail: givingGift ? value("recipientEmail") : "",
      giftMessage: givingGift ? value("giftMessage") : "",
      drawEntry: tier?.includesDraw ? checked("drawEntry") : "",
      contactConsent: checked("contactConsent"),
    };
    const result = schema.safeParse(data);
    if (!result.success) {
      const next: FormErrors = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const body = new FormData();
      for (const [key, field] of Object.entries(result.data)) {
        if (field) body.set(key, field);
      }
      protection.appendTo(body);
      const response = await fetch(HOLIDAY_BUY_API, { method: "POST", body });
      const json = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        checkout?: { ready?: boolean; redirectUrl?: string };
      } | null;
      if (!response.ok || !json?.ok) {
        throw new Error(json?.error || "Something went wrong. Please try again or call us.");
      }
      const checkout = safeCheckoutRedirect(
        json.checkout?.ready === true && typeof json.checkout.redirectUrl === "string"
          ? { ready: true, redirectUrl: json.checkout.redirectUrl }
          : { ready: false, reason: "not_configured" },
      );
      if (checkout.ready) {
        window.location.assign(checkout.redirectUrl);
        return;
      }
      setSubmitted(true);
      form.reset();
      setTierId("");
      setGivingGift(false);
    } catch (error) {
      protection.resetChallenge();
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again or call us.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="border border-border bg-card p-8 text-center sm:p-10">
        <CheckCircle2 className="mx-auto h-12 w-12" aria-hidden="true" />
        <h3 className="mt-5 font-display text-3xl text-foreground">Request received</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{BUY_CONFIRMATION}</p>
        <p className="mt-3 text-sm leading-relaxed">
          No payment has been taken. Call{" "}
          <a href={PHONE_TEL} className="underline">
            {PHONE_DISPLAY}
          </a>{" "}
          if you would rather talk now.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative border border-border bg-card p-6 sm:p-9"
    >
      <h3 className="font-display text-3xl text-foreground">Request your certificate</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Send your request and we will confirm your order and payment details by email.
      </p>
      <noscript>
        <p className="mt-4 text-sm leading-relaxed">
          This form needs JavaScript. Email {EMAIL} or call {PHONE_DISPLAY} to request a
          certificate. Do not send card details by email.
        </p>
      </noscript>

      <div className="mt-7 grid gap-6">
        <fieldset className="grid gap-3">
          <legend className="text-sm font-medium">Certificate (required)</legend>
          {HOLIDAY_TIERS.map((item) => {
            const selected = tierId === item.id;
            return (
              <label
                key={item.id}
                className="flex min-h-11 cursor-pointer gap-3 border p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                style={{ borderColor: selected ? HOLIDAY_GOLD : undefined }}
              >
                <input
                  type="radio"
                  name="tier"
                  value={item.id}
                  checked={selected}
                  onChange={() => setTierId(item.id)}
                  className="mt-1 h-5 w-5 shrink-0"
                  aria-invalid={errors.tier ? true : undefined}
                />
                <span>
                  <span className="block font-medium">
                    {item.name} ({formatDollars(item.price)})
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {item.towards}. {item.includes}.
                  </span>
                </span>
              </label>
            );
          })}
          {errors.tier && (
            <p role="alert" className="text-sm text-destructive">
              {errors.tier}
            </p>
          )}
        </fieldset>

        <div className="grid gap-2 sm:max-w-[10rem]">
          <Label htmlFor="buy-quantity">Quantity (required)</Label>
          <Input
            id="buy-quantity"
            name="quantity"
            type="number"
            min={1}
            max={5}
            defaultValue={1}
            inputMode="numeric"
            className={fieldClass}
          />
          <p className="text-xs text-muted-foreground">1 to 5. One certificate per project.</p>
          {errors.quantity && (
            <p role="alert" className="text-sm text-destructive">
              {errors.quantity}
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="buy-name">Your full name (required)</Label>
          <Input
            id="buy-name"
            name="name"
            autoComplete="name"
            maxLength={LIMITS.name}
            className={fieldClass}
          />
          {errors.name && (
            <p role="alert" className="text-sm text-destructive">
              {errors.name}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="buy-email">Email (required)</Label>
            <Input
              id="buy-email"
              name="email"
              type="email"
              autoComplete="email"
              className={fieldClass}
            />
            {errors.email && (
              <p role="alert" className="text-sm text-destructive">
                {errors.email}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="buy-phone">Phone (required)</Label>
            <Input
              id="buy-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className={fieldClass}
            />
            {errors.phone && (
              <p role="alert" className="text-sm text-destructive">
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        <fieldset className="grid gap-4">
          <legend className="text-sm font-medium">Address (required)</legend>
          <div className="grid gap-2">
            <Label htmlFor="buy-street">Street</Label>
            <Input
              id="buy-street"
              name="street"
              autoComplete="address-line1"
              className={fieldClass}
            />
            {errors.street && (
              <p role="alert" className="text-sm text-destructive">
                {errors.street}
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="buy-city">City</Label>
              <Input
                id="buy-city"
                name="city"
                autoComplete="address-level2"
                className={fieldClass}
              />
              {errors.city && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.city}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="buy-province">Province</Label>
              <select
                id="buy-province"
                name="province"
                defaultValue="Nova Scotia"
                className="h-9 w-full rounded-none border border-input bg-transparent px-3 text-base"
              >
                {PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
              {errors.province && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.province}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="buy-postal">Postal code</Label>
              <Input
                id="buy-postal"
                name="postal"
                autoComplete="postal-code"
                className={fieldClass}
              />
              {errors.postal && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.postal}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="givingGift"
            value="yes"
            checked={givingGift}
            onChange={(event) => setGivingGift(event.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span>Giving this as a gift?</span>
        </label>
        {givingGift && (
          <div className="grid gap-4 border border-border p-4">
            <div className="grid gap-2">
              <Label htmlFor="buy-recipient">Recipient name (required)</Label>
              <Input id="buy-recipient" name="recipientName" className={fieldClass} />
              {errors.recipientName && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.recipientName}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="buy-recipient-email">Recipient email (optional)</Label>
              <Input
                id="buy-recipient-email"
                name="recipientEmail"
                type="email"
                className={fieldClass}
              />
              {errors.recipientEmail && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.recipientEmail}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="buy-gift-message">Gift message (optional)</Label>
              <Textarea
                id="buy-gift-message"
                name="giftMessage"
                rows={3}
                maxLength={LIMITS.giftMessage}
                className={fieldClass}
              />
              {errors.giftMessage && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.giftMessage}
                </p>
              )}
            </div>
          </div>
        )}

        {tier?.includesDraw && (
          <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
            <input
              type="checkbox"
              name="drawEntry"
              value="yes"
              className="mt-0.5 h-5 w-5 shrink-0"
            />
            <span>
              I own my home in Nova Scotia and am 19 or older (I would like my automatic prize draw
              entry)
            </span>
          </label>
        )}
        {errors.drawEntry && (
          <p role="alert" className="text-sm text-destructive">
            {errors.drawEntry}
          </p>
        )}

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="contactConsent"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span>
            I agree to be contacted by Hempston Home about my request. I have read the certificate
            terms. (required)
          </span>
        </label>
        {errors.contactConsent && (
          <p role="alert" className="text-sm text-destructive">
            {errors.contactConsent}
          </p>
        )}

        {protection.fields}
        {submitError && (
          <p ref={errorRef} tabIndex={-1} role="alert" className="text-sm text-destructive">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center border border-foreground text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-foreground hover:text-background disabled:opacity-50"
        >
          {isSubmitting ? "Sending request" : "Send my request"}
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {BUY_TERMS} {META_DISCLAIMER}{" "}
          <a href={HOLIDAY_RULES_PATH} className="underline">
            Read the full contest rules
          </a>
          .
        </p>
      </div>
    </form>
  );
}
