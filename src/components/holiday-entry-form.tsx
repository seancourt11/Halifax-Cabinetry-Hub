import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { CheckCircle2, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFormProtection } from "@/components/form-protection";
import {
  ENTRY_NEEDS_DETAIL,
  HOLIDAY_ENTRY_API,
  HOLIDAY_FILE_ACCEPT,
  HOLIDAY_FILE_EXTENSIONS,
  HOLIDAY_MAX_FILE_BYTES,
  HOLIDAY_MAX_FILES,
  HOLIDAY_MAX_TOTAL_BYTES,
  LIMITS,
} from "@/data/holiday-certificates";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/site";

const extensions: readonly string[] = HOLIDAY_FILE_EXTENSIONS;

const schema = z.object({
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
  description: z
    .string()
    .trim()
    .max(LIMITS.description, "Description must be under 1500 characters."),
  homeowner: z.literal("yes", {
    errorMap: () => ({
      message: "Confirm you are the homeowner, or have the homeowner's permission.",
    }),
  }),
  age19: z.literal("yes", {
    errorMap: () => ({ message: "Confirm you are 19 or older." }),
  }),
  contactConsent: z.literal("yes", {
    errorMap: () => ({ message: "Consent to be contacted about this entry is required." }),
  }),
});

type FormErrors = Partial<Record<keyof z.infer<typeof schema>, string>>;

function extensionOf(name: string) {
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return "";
  return name.slice(dot + 1).toLowerCase();
}

export function HolidayEntryForm() {
  const [errors, setErrors] = useState<FormErrors>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const protection = useFormProtection("light");

  useEffect(() => {
    if (submitError) errorRef.current?.focus();
  }, [submitError]);

  function handleFiles(selected: FileList | null) {
    if (!selected) return;
    const incoming = Array.from(selected);
    const combined = [...files, ...incoming].slice(0, HOLIDAY_MAX_FILES);
    const rejected = combined.find((file) => !extensions.includes(extensionOf(file.name)));
    if (rejected) {
      setFileError(
        `"${rejected.name}" is not an accepted file type. Attach an image, PDF, or Word document.`,
      );
      return;
    }
    const oversize = combined.find((file) => file.size > HOLIDAY_MAX_FILE_BYTES);
    if (oversize) {
      setFileError(`"${oversize.name}" is larger than 10 MB.`);
      return;
    }
    const total = combined.reduce((sum, file) => sum + file.size, 0);
    if (total > HOLIDAY_MAX_TOTAL_BYTES) {
      setFileError("Attachments are too large overall. Please remove a file and try again.");
      return;
    }
    if (files.length + incoming.length > HOLIDAY_MAX_FILES) {
      setFileError(`You can attach up to ${HOLIDAY_MAX_FILES} files.`);
    } else {
      setFileError(null);
    }
    setFiles(combined);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const checked = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement).checked ? "yes" : "";
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      address: (form.elements.namedItem("address") as HTMLTextAreaElement).value,
      description: (form.elements.namedItem("description") as HTMLTextAreaElement).value,
      homeowner: checked("homeowner"),
      age19: checked("age19"),
      contactConsent: checked("contactConsent"),
    };
    const result = schema.safeParse(data);
    const next: FormErrors = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormErrors;
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    const description = data.description.trim();
    if (files.length === 0 && description.length < LIMITS.descriptionMin && !next.description) {
      next.description = ENTRY_NEEDS_DETAIL;
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      const order = [
        "name",
        "email",
        "phone",
        "address",
        "description",
        "homeowner",
        "age19",
        "contactConsent",
      ] as const;
      const first = order.find((key) => next[key]);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!result.success) return;

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const body = new FormData();
      body.set("name", result.data.name);
      body.set("email", result.data.email);
      body.set("phone", result.data.phone);
      body.set("address", result.data.address);
      body.set("description", result.data.description);
      body.set("homeowner", "yes");
      body.set("age19", "yes");
      body.set("contactConsent", "yes");
      if ((form.elements.namedItem("marketingOptIn") as HTMLInputElement).checked) {
        body.set("marketingOptIn", "yes");
      }
      for (const file of files) body.append("attachments", file);
      protection.appendTo(body);

      const response = await fetch(HOLIDAY_ENTRY_API, { method: "POST", body });
      const json = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!response.ok || !json?.ok) {
        throw new Error(json?.error || "Something went wrong. Please try again or call us.");
      }
      setSubmitted(true);
      form.reset();
      setFiles([]);
      setFileError(null);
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
        <h3 className="mt-5 font-display text-2xl text-foreground">Free entry received</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          No purchase was required, and no payment was taken. This preview does not confirm a prize.
          Official rules are still a placeholder. Call{" "}
          <a href={PHONE_TEL} className="font-medium text-foreground underline">
            {PHONE_DISPLAY}
          </a>{" "}
          with questions.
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
      <h3 className="font-display text-2xl text-foreground">Free entry, no purchase necessary</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Enter the draw without buying a certificate. Add a file or a short description of your
        kitchen. You do not need both.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Placeholder for legal review: requiring one file or a short description should be confirmed
        as a fair free entry. The homeowner checkbox may also need review.
      </p>
      <noscript>
        <p className="mt-4 text-sm leading-relaxed">
          This form needs JavaScript. To enter without it, email {EMAIL} or call {PHONE_DISPLAY} and
          say you want the free holiday certificate draw entry.
        </p>
      </noscript>

      <div className="mt-7 grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="entry-name">Full name (required)</Label>
          <Input
            id="entry-name"
            name="name"
            autoComplete="name"
            maxLength={LIMITS.name}
            aria-required="true"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "entry-name-error" : undefined}
          />
          {errors.name && (
            <p id="entry-name-error" role="alert" className="text-sm text-destructive">
              {errors.name}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="entry-email">Email (required)</Label>
            <Input
              id="entry-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={LIMITS.email}
              aria-required="true"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "entry-email-error" : undefined}
            />
            {errors.email && (
              <p id="entry-email-error" role="alert" className="text-sm text-destructive">
                {errors.email}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="entry-phone">Phone (required)</Label>
            <Input
              id="entry-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={LIMITS.phone}
              aria-required="true"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "entry-phone-error" : undefined}
            />
            {errors.phone && (
              <p id="entry-phone-error" role="alert" className="text-sm text-destructive">
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="entry-address">Mailing address (required)</Label>
          <Textarea
            id="entry-address"
            name="address"
            rows={3}
            autoComplete="street-address"
            maxLength={LIMITS.address}
            aria-required="true"
            aria-invalid={errors.address ? true : undefined}
            aria-describedby={errors.address ? "entry-address-error" : undefined}
          />
          {errors.address && (
            <p id="entry-address-error" role="alert" className="text-sm text-destructive">
              {errors.address}
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="entry-description">Short description of the kitchen</Label>
          <Textarea
            id="entry-description"
            name="description"
            rows={4}
            maxLength={LIMITS.description}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={
              errors.description
                ? "entry-description-hint entry-description-error"
                : "entry-description-hint"
            }
          />
          <p id="entry-description-hint" className="text-xs leading-relaxed text-muted-foreground">
            Required only if you do not attach a file. At least {LIMITS.descriptionMin} characters.
            Plans, a design package, sketches, or photos can take the place of this note.
          </p>
          {errors.description && (
            <p id="entry-description-error" role="alert" className="text-sm text-destructive">
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="entry-files">Kitchen files</Label>
          <input
            ref={fileInputRef}
            id="entry-files"
            type="file"
            multiple
            accept={HOLIDAY_FILE_ACCEPT}
            className="sr-only"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="w-full justify-center gap-2 sm:w-auto"
          >
            <Paperclip className="h-4 w-4" aria-hidden="true" />
            Attach files
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Images, PDF, or Word. Up to {HOLIDAY_MAX_FILES} files, 10 MB each, 20 MB total. Files
            are emailed to Hempston and are not posted on the website. SVG files are not accepted.
          </p>
          {files.length > 0 && (
            <ul className="mt-1 grid gap-1.5">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between gap-3 border border-border px-3 py-2 text-sm"
                >
                  <span className="min-w-0 truncate">
                    {file.name}
                    <span className="ml-2 text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                    className="inline-flex h-11 w-11 items-center justify-center"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {fileError && (
            <p role="alert" className="text-sm text-destructive">
              {fileError}
            </p>
          )}
        </div>

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="homeowner"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[oklch(0.16_0_0)]"
            aria-invalid={errors.homeowner ? true : undefined}
            aria-describedby={errors.homeowner ? "entry-homeowner-error" : undefined}
          />
          <span>I am the homeowner, or I have the homeowner's permission to enter. (required)</span>
        </label>
        {errors.homeowner && (
          <p id="entry-homeowner-error" role="alert" className="text-sm text-destructive">
            {errors.homeowner}
          </p>
        )}

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="age19"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[oklch(0.16_0_0)]"
            aria-invalid={errors.age19 ? true : undefined}
            aria-describedby={errors.age19 ? "entry-age-error" : undefined}
          />
          <span>I confirm I am 19 years of age or older. (required)</span>
        </label>
        {errors.age19 && (
          <p id="entry-age-error" role="alert" className="text-sm text-destructive">
            {errors.age19}
          </p>
        )}

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="contactConsent"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[oklch(0.16_0_0)]"
            aria-invalid={errors.contactConsent ? true : undefined}
            aria-describedby={errors.contactConsent ? "entry-consent-error" : undefined}
          />
          <span>
            I agree that Hempston Home may email or phone me about this free entry. I can withdraw
            this consent by emailing {EMAIL}. (required)
          </span>
        </label>
        {errors.contactConsent && (
          <p id="entry-consent-error" role="alert" className="text-sm text-destructive">
            {errors.contactConsent}
          </p>
        )}

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="marketingOptIn"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[oklch(0.16_0_0)]"
          />
          <span>
            Optional: send me occasional news about Hempston Home projects. Leave this unchecked if
            you only want mail about this entry.
          </span>
        </label>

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
          {isSubmitting ? "Sending entry" : "Submit free entry"}
        </Button>
      </div>
    </form>
  );
}
