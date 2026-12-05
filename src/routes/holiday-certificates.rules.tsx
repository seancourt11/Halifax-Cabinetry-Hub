import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HOLIDAY_GOLD, HOLIDAY_PATH } from "@/data/holiday-certificates";
import {
  HOLIDAY_RULE_SECTIONS,
  RULES_BANNER,
  RULES_CLOSING,
  RULES_PREAMBLE,
} from "@/data/holiday-certificate-rules";

export const Route = createFileRoute("/holiday-certificates/rules")({
  head: () => ({
    meta: [
      { title: "Holiday Kitchen Prize Draw rules (draft) | Hempston Home" },
      {
        name: "description",
        content:
          "Draft official rules for the Hempston Home Holiday Kitchen Prize Draw. Pending legal review. Not published.",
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
      <p className="bg-foreground px-5 py-3 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-background">
        Preview only. This page is not published.
      </p>
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <p
          className="border px-4 py-3 text-sm font-medium uppercase tracking-[0.14em]"
          style={{ borderColor: HOLIDAY_GOLD, color: HOLIDAY_GOLD }}
        >
          {RULES_BANNER}
        </p>
        <h1 className="mt-8 font-display text-4xl text-foreground sm:text-5xl">
          Hempston Home Holiday Kitchen Prize Draw: official rules
        </h1>
        <div className="mt-6 grid gap-4 text-sm leading-relaxed">
          {RULES_PREAMBLE.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {HOLIDAY_RULE_SECTIONS.map((section) => (
          <section key={section.id} className="mt-10">
            <h2 className="font-display text-3xl">{section.heading}</h2>
            {section.pendingLawyerReview ? (
              <p className="mt-3 text-sm font-medium" style={{ color: HOLIDAY_GOLD }}>
                Pending lawyer review
              </p>
            ) : null}
            <div className="mt-3 grid gap-3 text-sm leading-relaxed text-muted-foreground">
              {section.blocks.map((block, index) => {
                if (block.type === "list") {
                  return (
                    <ul key={index} className="grid gap-2">
                      {block.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === "note") {
                  return (
                    <p key={index} className="text-foreground">
                      {block.text}
                    </p>
                  );
                }
                return <p key={index}>{block.text}</p>;
              })}
            </div>
          </section>
        ))}
        <p className="mt-12 text-sm">{RULES_CLOSING}</p>
        <p className="mt-8">
          <a href={HOLIDAY_PATH} className="underline">
            Back to Holiday Kitchen Certificates
          </a>
        </p>
      </article>
      <SiteFooter />
    </div>
  );
}
