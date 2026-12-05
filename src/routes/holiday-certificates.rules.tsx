import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HOLIDAY_PATH } from "@/data/holiday-certificates";
import {
  HOLIDAY_RULE_SECTIONS,
  RULES_PREAMBLE,
  RULES_TITLE,
} from "@/data/holiday-certificate-rules";

export const Route = createFileRoute("/holiday-certificates/rules")({
  head: () => ({
    meta: [
      { title: "Holiday Kitchen Prize Draw official rules | Hempston Home" },
      {
        name: "description",
        content:
          "Official rules for the Hempston Home Holiday Kitchen Prize Draw. Preview only. Not published.",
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
        <h1 className="font-display text-4xl text-foreground sm:text-5xl">{RULES_TITLE}</h1>
        <div className="mt-6 grid gap-4 text-sm font-medium leading-relaxed text-foreground">
          {RULES_PREAMBLE.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {HOLIDAY_RULE_SECTIONS.map((section) => (
          <section key={section.id} className="mt-10">
            <h2 className="font-display text-3xl">{section.heading}</h2>
            <div className="mt-3 grid gap-3 text-sm leading-relaxed text-muted-foreground">
              {section.blocks.map((block, index) => {
                if (block.type === "list") {
                  return (
                    <ul key={index} className="grid list-disc gap-2 pl-5">
                      {block.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === "note") {
                  return (
                    <p key={index} className="font-medium text-foreground">
                      {block.text}
                    </p>
                  );
                }
                return <p key={index}>{block.text}</p>;
              })}
            </div>
          </section>
        ))}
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
