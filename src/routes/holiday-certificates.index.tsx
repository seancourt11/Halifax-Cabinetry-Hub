import { createFileRoute } from "@tanstack/react-router";
import { HolidayCertificatesPage } from "@/components/holiday-certificates-page";
import { HOLIDAY_FAQ, HOLIDAY_PATH, SEO_DESCRIPTION, SEO_TITLE } from "@/data/holiday-certificates";
import { faqPageSchema, SITE_URL } from "@/lib/schema";

/**
 * Unlisted preview. robots noindex is set here and again with X-Robots-Tag in vercel.json.
 */
export const Route = createFileRoute("/holiday-certificates/")({
  head: () => ({
    meta: [
      { title: SEO_TITLE },
      { name: "description", content: SEO_DESCRIPTION },
      { property: "og:title", content: SEO_TITLE },
      { property: "og:description", content: SEO_DESCRIPTION },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { name: "googlebot", content: "noindex, nofollow, noarchive" },
    ],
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
