import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFormProtection } from "@/components/form-protection";
import { safeCheckoutRedirect } from "@/lib/holiday-checkout";
import {
  HOLIDAY_BUY_API,
  HOLIDAY_TIER_IDS,
  HOLIDAY_TIERS,
  LIMITS,
  formatDollars,
} from "@/data/holiday-certificates";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/site";

const schema = z.object({
  tier: z.enum(HOLIDAY_TIER_IDS, { message: "Choose a certificate." }),
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(LIMITS.name, "Name must be under 100 characters."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email.")
    .max(LIMITS.email, "Email must be under 255 characters."),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter a phone number.")
    .max(LIMITS.phone, "Phone must be under 30 characters.")
    .refine((value) => {
      if (!/^[0-9+().\-\s]+$/.test(value)) return false;
      const digits = value.replace(/\D/g, "").length;
      return digits >= LIMITS.phoneMinDigits && digits <= LIMITS.phoneMaxDigits;
    }, "Enter a phone number we can call."),
  address: z
    .string()
    .trim()
    .min(LIMITS.addressMin, "Enter a mailing address.")
    .max(LIMITS.address, "Mailing address must be under 400 characters."),
  contactConsent: z.literal("yes", {
    errorMap: () => ({ message: "Consent to be contacted about this request is required." }),
  }),
});

type FormErrors = Partial<Record<keyof z.infer<typeof schema>, string>>;

const FIELD_ORDER = ["tier", "name", "email", "phone", "address", "contactConsent"] as const;

export function HolidayBuyForm() {
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const protection = useFormProtection("light");

  useEffect(() => {
    if (submitError) errorRef.current?.focus();
  }, [submitError]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const tier = form.querySelector<HTMLInputElement>('input[name="tier"]:checked')?.value ?? "";
    const consent = (form.elements.namedItem("contactConsent") as HTMLInputElement).checked
      ? "yes"
      : "";
    const data = {
      tier,
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      address: (form.elements.namedItem("address") as HTMLTextAreaElement).value,
      contactConsent: consent,
    };
    const result = schema.safeParse(data);
    if (!result.success) {
      const next: FormErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormErrors;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const first = FIELD_ORDER.find((key) => next[key]);
      const field = first ? form.querySelector<HTMLElement>(`[name="${first}"]`) : null;
      field?.focus();
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const body = new FormData();
      body.set("tier", result.data.tier);
      body.set("name", result.data.name);
      body.set("email", result.data.email);
      body.set("phone", result.data.phone);
      body.set("address", result.data.address);
      body.set("contactConsent", "yes");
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

      // Future hosted checkout. Unreachable until hostedCheckoutForTier is wired.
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
      <div className="rounded-lg border border-border bg-card p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
        <CheckCircle2 className="mx-auto h-12 w-12" aria-hidden="true" />
        <h3 className="mt-5 font-display text-2xl text-foreground">Request received</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This was a request to buy. No payment was taken. A Hempston teammate will contact you
          about the certificate. Do not send card details by email. Call{" "}
          <a href={PHONE_TEL} className="font-medium text-foreground underline">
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
      className="relative rounded-lg border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-9"
    >
      <h3 className="font-display text-2xl text-foreground">Buy a certificate</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        This is a request to buy. No payment is taken on this page, and no card number is asked for.
        Placeholder: a hosted checkout link can be added later.
      </p>
      <noscript>
        <p className="mt-4 text-sm leading-relaxed">
          This form needs JavaScript. Email {EMAIL} or call {PHONE_DISPLAY} to request a
          certificate. Do not send card details by email.
        </p>
      </noscript>

      <div className="mt-7 grid gap-6">
        <fieldset className="grid gap-3">
          <legend className="text-sm font-medium">Choose a certificate (required)</legend>
          <div className="grid gap-3">
            {HOLIDAY_TIERS.map((tier) => (
              <label
                key={tier.id}
                className="flex min-h-11 cursor-pointer gap-3 border border-border p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              >
                <input
                  type="radio"
                  name="tier"
                  value={tier.id}
                  className="mt-1 h-5 w-5 shrink-0 accent-[oklch(0.16_0_0)]"
                  aria-invalid={errors.tier ? true : undefined}
                  aria-describedby={errors.tier ? "buy-tier-error" : undefined}
                />
                <span>
                  <span className="block font-medium">
                    {formatDollars(tier.price)} for {tier.creditLabel}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {tier.perks.join(". ")}.
                  </span>
                </span>
              </label>
            ))}
          </div>
          {errors.tier && (
            <p id="buy-tier-error" role="alert" className="text-sm text-destructive">
              {errors.tier}
            </p>
          )}
        </fieldset>

        <div className="grid gap-2">
          <Label htmlFor="buy-name">Full name (required)</Label>
          <Input
            id="buy-name"
            name="name"
            autoComplete="name"
            maxLength={LIMITS.name}
            aria-required="true"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "buy-name-error" : undefined}
          />
          {errors.name && (
            <p id="buy-name-error" role="alert" className="text-sm text-destructive">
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
              maxLength={LIMITS.email}
              aria-required="true"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "buy-email-error" : undefined}
            />
            {errors.email && (
              <p id="buy-email-error" role="alert" className="text-sm text-destructive">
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
              maxLength={LIMITS.phone}
              aria-required="true"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "buy-phone-error" : undefined}
            />
            {errors.phone && (
              <p id="buy-phone-error" role="alert" className="text-sm text-destructive">
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="buy-address">Mailing address (required)</Label>
          <Textarea
            id="buy-address"
            name="address"
            rows={3}
            autoComplete="street-address"
            maxLength={LIMITS.address}
            aria-required="true"
            aria-invalid={errors.address ? true : undefined}
            aria-describedby={errors.address ? "buy-address-error" : undefined}
          />
          {errors.address && (
            <p id="buy-address-error" role="alert" className="text-sm text-destructive">
              {errors.address}
            </p>
          )}
        </div>

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="contactConsent"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[oklch(0.16_0_0)]"
            aria-invalid={errors.contactConsent ? true : undefined}
            aria-describedby={errors.contactConsent ? "buy-consent-error" : undefined}
          />
          <span>
            I agree that Hempston Home may email or phone me about this certificate request. I can
            withdraw this consent by emailing {EMAIL}. (required)
          </span>
        </label>
        {errors.contactConsent && (
          <p id="buy-consent-error" role="alert" className="text-sm text-destructive">
            {errors.contactConsent}
          </p>
        )}

        {protection.fields}

        {submitError && (
          <p ref={errorRef} tabIndex={-1} role="alert" className="text-sm text-destructive">
            {submitError}
          </p>
        )}

        <Button
          type="submit"
          size="xl"
          className="w-full"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? "Sending request" : "Submit request to buy"}
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Do not enter a card number. Payment is not connected. Questions: {EMAIL} or{" "}
          {PHONE_DISPLAY}.
        </p>
      </div>
    </form>
  );
}
