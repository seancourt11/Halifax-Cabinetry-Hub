import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HolidayBuyForm } from "@/components/holiday-buy-form";
import { HolidayCountdown } from "@/components/holiday-countdown";
import { HolidayEntryForm } from "@/components/holiday-entry-form";
import { Button } from "@/components/ui/button";
import {
  CHARITY_NOTE,
  HOLIDAY_PRIZES,
  HOLIDAY_RULES_PATH,
  HOLIDAY_TIERS,
  formatDollars,
} from "@/data/holiday-certificates";

export function HolidayCertificatesPage() {
  return (
    <div className="min-h-screen bg-background">
      <p className="bg-foreground px-5 py-3 text-center text-xs font-medium uppercase tracking-[0.16em] text-background">
        Preview only. Not in the menu. Copy and visuals are placeholders.
      </p>
      <SiteHeader />

      <section className="border-b border-white/10 bg-[oklch(0.14_0_0)] px-5 py-16 text-left sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="tracked text-xs font-medium text-white/70">Placeholder preview</p>
          <h1 className="mt-5 text-balance font-display text-4xl font-semibold uppercase leading-tight tracking-[0.08em] text-white sm:text-6xl sm:tracking-[0.12em]">
            Holiday Kitchen Certificates
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80">
            A holiday certificate towards a Hempston kitchen. Final wording, photography, and the
            official offer are not ready. Nothing on this page is a confirmed promotion yet.
          </p>
          <HolidayCountdown />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="heroLight" size="lg">
              <a href="#request">Request to buy</a>
            </Button>
            <Button asChild variant="heroOutline" size="lg">
              <a href="#free-entry">Free entry, no purchase</a>
            </Button>
          </div>
        </div>
      </section>

      <section id="certificates" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <p className="tracked text-xs font-medium text-muted-foreground">Placeholder amounts</p>
          <h2 className="mt-4 font-display text-4xl text-foreground sm:text-5xl">
            Four certificates
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Prices below are the draft offer. Two certificates cost $500 and are not the same.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {HOLIDAY_TIERS.map((tier) => (
              <li key={tier.id} className="flex flex-col border border-border p-6">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  Pay {formatDollars(tier.price)}
                </p>
                <h3 className="mt-3 font-display text-3xl text-foreground">{tier.creditLabel}</h3>
                <ul className="mt-4 grid gap-2 text-sm leading-relaxed">
                  {tier.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="draw"
        className="scroll-mt-24 border-t border-border px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-3xl">
          <p className="tracked text-xs font-medium text-muted-foreground">Placeholder prizes</p>
          <h2 className="mt-4 font-display text-4xl text-foreground sm:text-5xl">Prize draw</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            The $1,500 and $5,000 certificates include an automatic draw entry. You can also enter
            free. No purchase is necessary.
          </p>
          <ul className="mt-8 grid gap-3">
            {HOLIDAY_PRIZES.map((prize) => (
              <li key={prize.id} className="border border-border px-5 py-4 text-base">
                {prize.label}
              </li>
            ))}
          </ul>
          <div className="mt-8 border border-border p-5 text-sm leading-relaxed">
            <p>
              Placeholder for the skill-testing question. Canadian prize draws usually ask one
              before a winner is confirmed. The question is not written yet, and this preview does
              not ask it.
            </p>
            <p className="mt-3">
              No purchase necessary.{" "}
              <a href={HOLIDAY_RULES_PATH} className="font-medium text-foreground underline">
                Read the full rules (placeholder)
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl text-foreground">Charity</h2>
          <p className="mt-4 text-base leading-relaxed">{CHARITY_NOTE}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            For review before this is public: confirm whether 5% is taken from the amount paid or
            from the certificate credit, and replace the charity name.
          </p>
        </div>
      </section>

      <section
        id="request"
        className="scroll-mt-24 border-t border-border bg-secondary px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-2xl">
          <HolidayBuyForm />
        </div>
      </section>

      <section
        id="free-entry"
        className="scroll-mt-24 border-t border-border px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-2xl">
          <HolidayEntryForm />
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
