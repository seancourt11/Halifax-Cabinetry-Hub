import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { CheckCircle2, Paperclip, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFormProtection } from "@/components/form-protection";
import {
  ENTRY_CONFIRMATION,
  ENTRY_NEEDS_DETAIL,
  ENTRY_TERMS,
  HOLIDAY_ENTRY_API,
  HOLIDAY_FILE_ACCEPT,
  HOLIDAY_FILE_EXTENSIONS,
  HOLIDAY_MAX_FILE_BYTES,
  HOLIDAY_MAX_FILES,
  HOLIDAY_MAX_TOTAL_BYTES,
  HOLIDAY_RULES_PATH,
  LIMITS,
  META_DISCLAIMER,
  NS_ADDRESS_MESSAGE,
  SKILL_TESTING_NOTE,
  isNovaScotia,
  isNovaScotiaPostal,
} from "@/data/holiday-certificates";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/lib/site";

const extensions: readonly string[] = HOLIDAY_FILE_EXTENSIONS;
const fieldClass = "rounded-none";

const schema = z
  .object({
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
    description: z
      .string()
      .trim()
      .max(LIMITS.description, "Description must be under 1500 characters."),
    homeowner: z.literal("yes", {
      errorMap: () => ({ message: "Confirm you own your home in Nova Scotia." }),
    }),
    age19: z.literal("yes", {
      errorMap: () => ({ message: "Confirm you are 19 years of age or older." }),
    }),
    contactConsent: z.literal("yes", {
      errorMap: () => ({ message: "Consent to the contest rules is required." }),
    }),
  })
  .superRefine((data, ctx) => {
    if (!isNovaScotia(data.province) || !isNovaScotiaPostal(data.postal)) {
      ctx.addIssue({ code: "custom", path: ["province"], message: NS_ADDRESS_MESSAGE });
    }
  });

type FormErrors = Partial<Record<string, string>>;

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
    setFileError(
      files.length + incoming.length > HOLIDAY_MAX_FILES
        ? `You can attach up to ${HOLIDAY_MAX_FILES} files.`
        : null,
    );
    setFiles(combined);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? "";
    const checked = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement).checked ? "yes" : "";
    const data = {
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      street: value("street"),
      city: value("city"),
      province: value("province"),
      postal: value("postal"),
      description: value("description"),
      homeowner: checked("homeowner"),
      age19: checked("age19"),
      contactConsent: checked("contactConsent"),
    };
    const result = schema.safeParse(data);
    const next: FormErrors = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
    }
    if (
      files.length === 0 &&
      data.description.trim().length < LIMITS.descriptionMin &&
      !next.description
    ) {
      next.description = ENTRY_NEEDS_DETAIL;
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      const first = Object.keys(next)[0];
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
      body.set("street", result.data.street);
      body.set("city", result.data.city);
      body.set("province", result.data.province);
      body.set("postal", result.data.postal);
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
        <h3 className="mt-5 font-display text-3xl text-foreground">You are entered</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{ENTRY_CONFIRMATION}</p>
        <p className="mt-3 text-sm">
          Questions:{" "}
          <a href={PHONE_TEL} className="underline">
            {PHONE_DISPLAY}
          </a>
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
      <h3 className="font-display text-3xl text-foreground">Enter the prize draw for free</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Tell us about your kitchen project in whichever way is easiest. Upload your plans or photos,
        or write a short description.
      </p>
      <noscript>
        <p className="mt-4 text-sm leading-relaxed">
          This form needs JavaScript. To enter without it, email {EMAIL} or call {PHONE_DISPLAY} and
          say you want the free holiday certificate draw entry.
        </p>
      </noscript>

      <div className="mt-7 grid gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2 border border-border p-4">
            <Label htmlFor="entry-files">Upload</Label>
            <p className="text-xs leading-relaxed text-muted-foreground">
              House plans, a kitchen design package, a sketch, or photos of your current kitchen.
              PDF, JPG, PNG or HEIC. Up to {HOLIDAY_MAX_FILES} files, 10 MB each.
            </p>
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
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-11 items-center justify-center gap-2 border border-foreground text-[11px] font-medium uppercase tracking-[0.18em]"
            >
              <Paperclip className="h-4 w-4" aria-hidden="true" />
              Attach files
            </button>
            {files.length > 0 && (
              <ul className="grid gap-1.5">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="min-w-0 truncate">{file.name}</span>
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
          <div className="grid content-start gap-2 border border-border p-4">
            <Label htmlFor="entry-description">Or write</Label>
            <Textarea
              id="entry-description"
              name="description"
              rows={6}
              maxLength={LIMITS.description}
              className={fieldClass}
              aria-describedby="entry-description-hint"
            />
            <p
              id="entry-description-hint"
              className="text-xs leading-relaxed text-muted-foreground"
            >
              A short description of your kitchen project, about 2 to 5 sentences. At least{" "}
              {LIMITS.descriptionMin} characters. Either this or an upload is enough.
            </p>
            {errors.description && (
              <p role="alert" className="text-sm text-destructive">
                {errors.description}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="entry-name">Your full name (required)</Label>
          <Input id="entry-name" name="name" autoComplete="name" className={fieldClass} />
          {errors.name && (
            <p role="alert" className="text-sm text-destructive">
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
              className={fieldClass}
            />
            {errors.email && (
              <p role="alert" className="text-sm text-destructive">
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
          <legend className="text-sm font-medium">Nova Scotia address (required)</legend>
          <div className="grid gap-2">
            <Label htmlFor="entry-street">Street</Label>
            <Input
              id="entry-street"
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
              <Label htmlFor="entry-city">City</Label>
              <Input
                id="entry-city"
                name="city"
                autoComplete="address-level2"
                className={fieldClass}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="entry-province">Province</Label>
              <Input
                id="entry-province"
                name="province"
                defaultValue="Nova Scotia"
                autoComplete="address-level1"
                className={fieldClass}
              />
              {errors.province && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.province}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="entry-postal">Postal code</Label>
              <Input
                id="entry-postal"
                name="postal"
                autoComplete="postal-code"
                className={fieldClass}
              />
            </div>
          </div>
        </fieldset>

        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" name="homeowner" value="yes" className="mt-0.5 h-5 w-5 shrink-0" />
          <span>I own my home in Nova Scotia (required)</span>
        </label>
        {errors.homeowner && (
          <p role="alert" className="text-sm text-destructive">
            {errors.homeowner}
          </p>
        )}
        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" name="age19" value="yes" className="mt-0.5 h-5 w-5 shrink-0" />
          <span>I am 19 years of age or older (required)</span>
        </label>
        {errors.age19 && (
          <p role="alert" className="text-sm text-destructive">
            {errors.age19}
          </p>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{SKILL_TESTING_NOTE}</p>
        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="contactConsent"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span>
            I agree to the contest rules and to Hempston Home using my information to run the draw
            and, if I opt in below, to contact me about my project. (required)
          </span>
        </label>
        {errors.contactConsent && (
          <p role="alert" className="text-sm text-destructive">
            {errors.contactConsent}
          </p>
        )}
        <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="marketingOptIn"
            value="yes"
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span>Yes, send me Hempston Home news and offers. I can unsubscribe at any time.</span>
        </label>

        {protection.fields}
        {submitError && (
          <p ref={errorRef} tabIndex={-1} role="alert" className="text-sm text-destructive">
            {submitError}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center border border-foreground text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-foreground hover:text-background disabled:opacity-50"
        >
          {isSubmitting ? "Sending entry" : "Enter the draw"}
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {ENTRY_TERMS} {META_DISCLAIMER}{" "}
          <a href={HOLIDAY_RULES_PATH} className="underline">
            Full rules
          </a>
          .
        </p>
      </div>
    </form>
  );
}
