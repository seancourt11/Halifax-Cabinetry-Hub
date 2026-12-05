import { createFileRoute } from "@tanstack/react-router";
import { HolidayCertificatesPage } from "@/components/holiday-certificates-page";
import { HOLIDAY_FAQ, HOLIDAY_PATH, SEO_DESCRIPTION, SEO_TITLE } from "@/data/holiday-certificates";
import { faqPageSchema, SITE_URL } from "@/lib/schema";

const CANONICAL = `${SITE_URL}${HOLIDAY_PATH}`;

export const Route = createFileRoute("/holiday-certificates/")({
  head: () => ({
    meta: [
      { title: SEO_TITLE },
      { name: "description", content: SEO_DESCRIPTION },
      { property: "og:title", content: SEO_TITLE },
      { property: "og:description", content: SEO_DESCRIPTION },
      { property: "og:url", content: CANONICAL },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: SEO_TITLE,
          description: SEO_DESCRIPTION,
          url: `${SITE_URL}${HOLIDAY_PATH}`,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(faqPageSchema([...HOLIDAY_FAQ])),
      },
    ],
  }),
  component: HolidayCertificatesPage,
});
