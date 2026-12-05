import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  CHARITY_NOTE,
  HOLIDAY_PATH,
  HOLIDAY_PRIZES,
  SALE_ENDS_LABEL,
} from "@/data/holiday-certificates";

/**
 * Unlisted placeholder. Not linked from the menu or sitemap.
 */
export const Route = createFileRoute("/holiday-certificates/rules")({
  head: () => ({
    meta: [
      { title: "Holiday certificate rules (placeholder) | Hempston Home" },
      {
        name: "description",
        content:
          "Placeholder rules for the Hempston Home holiday certificate preview. Not official.",
      },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { name: "googlebot", content: "noindex, nofollow, noarchive" },
    ],
  }),
  component: HolidayRulesPage,
});

function HolidayRulesPage() {
  return (
    <div className="min-h-screen bg-background">
      <p className="bg-foreground px-5 py-3 text-center text-xs font-medium uppercase tracking-[0.16em] text-background">
        Preview only. These are not the official rules.
      </p>
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="tracked text-xs font-medium text-muted-foreground">Placeholder</p>
        <h1 className="mt-4 font-display text-4xl text-foreground sm:text-5xl">
          Holiday certificate rules
        </h1>
        <p className="mt-6 text-base leading-relaxed">
          This page is a placeholder. It is not a contest contract, and it should not be treated as
          legal advice or as the rules of a live draw. Replace it before anyone is invited to enter.
        </p>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Dates</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Placeholder: certificate requests on the draft page run until {SALE_ENDS_LABEL}. The
            draw close date is not set. It may not be the same day.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-3xl">No purchase necessary</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Placeholder: a free entry is offered. The draft form asks for at least one file or a
            short description, plus homeowner, age, and contact consent. Counsel should confirm that
            this is a fair way to enter and that the homeowner box does not shut out a lawful free
            entry.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-3xl">Skill-testing question</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Placeholder: a skill-testing question will be written here before any draw. This preview
            does not ask a question and does not pick a winner.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-3xl">Prizes</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-relaxed">
            {HOLIDAY_PRIZES.map((prize) => (
              <li key={prize.id}>{prize.label}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Placeholder amounts. Odds, regions, and how a winner is chosen are not written yet.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-3xl">Charity</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{CHARITY_NOTE}</p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-3xl">Uploaded files</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Placeholder: files sent with a free entry are emailed to Hempston staff. They are not
            stored on a public page. The privacy notice for those files still needs to be written.
          </p>
        </section>

        <p className="mt-12">
          <a href={HOLIDAY_PATH} className="font-medium text-foreground underline">
            Back to Holiday Kitchen Certificates
          </a>
        </p>
      </article>
      <SiteFooter />
    </div>
  );
}
