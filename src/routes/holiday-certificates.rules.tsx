import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  HOLIDAY_PAGE_NAME,
  HOLIDAY_PATH,
  HOLIDAY_RULES_PATH,
  RULES_PAGE_TITLE,
} from "@/data/holiday-certificates";
import { breadcrumbSchema, SITE_URL } from "@/lib/schema";
import { INSTAGRAM_URL } from "@/lib/site";
import {
  HOLIDAY_RULE_SECTIONS,
  RULES_PREAMBLE,
  RULES_TITLE,
} from "@/data/holiday-certificate-rules";

const CANONICAL = `${SITE_URL}${HOLIDAY_RULES_PATH}`;

function InstagramTag({ text }: { text: string }) {
  const parts = text.split("Hempston Home");
  return parts.map((part, index) => (
    <span key={index}>
      {part}
      {index < parts.length - 1 ? (
        <a href={INSTAGRAM_URL} className="underline">
          Hempston Home
        </a>
      ) : null}
    </span>
  ));
}

export const Route = createFileRoute("/holiday-certificates/rules")({
  head: () => ({
    meta: [
      { title: RULES_PAGE_TITLE },
      {
        name: "description",
        content: "Official prize draw rules for Hempston Home Holiday Gift Certificates.",
      },
      { property: "og:title", content: RULES_PAGE_TITLE },
      { property: "og:url", content: CANONICAL },
      { name: "twitter:title", content: RULES_PAGE_TITLE },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Holiday Gift Certificates: Prize Draw Rules",
          url: CANONICAL,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(
          breadcrumbSchema([
            { name: "Home", item: "/" },
            { name: HOLIDAY_PAGE_NAME, item: HOLIDAY_PATH },
            { name: "Prize Draw Rules", item: HOLIDAY_RULES_PATH },
          ]),
        ),
      },
    ],
  }),
  component: HolidayRulesPage,
});

function HolidayRulesPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <h1 className="font-display text-4xl text-foreground sm:text-5xl">{RULES_TITLE}</h1>
        <div className="mt-6 grid gap-4 text-sm font-medium leading-relaxed text-foreground">
          {RULES_PREAMBLE.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {HOLIDAY_RULE_SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="mt-10">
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
                      {block.instagramTag ? <InstagramTag text={block.text} /> : block.text}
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
            Back to Holiday Gift Certificates
          </a>
        </p>
      </article>
      <SiteFooter />
    </div>
  );
}
