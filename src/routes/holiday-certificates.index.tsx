import { createFileRoute } from "@tanstack/react-router";
import { HolidayCertificatesPage } from "@/components/holiday-certificates-page";
import {
  HERO_IMAGE_JPG,
  HERO_IMAGE_SIZES,
  HOLIDAY_FAQ,
  HOLIDAY_PAGE_NAME,
  HOLIDAY_PATH,
  SEO_DESCRIPTION,
  SEO_TITLE,
  heroImageSrcSet,
} from "@/data/holiday-certificates";
import { breadcrumbSchema, faqPageSchema, SITE_URL } from "@/lib/schema";

const CANONICAL = `${SITE_URL}${HOLIDAY_PATH}`;

export const Route = createFileRoute("/holiday-certificates/")({
  head: () => ({
    meta: [
      { title: SEO_TITLE },
      { name: "description", content: SEO_DESCRIPTION },
      { property: "og:title", content: SEO_TITLE },
      { property: "og:description", content: SEO_DESCRIPTION },
      { property: "og:url", content: CANONICAL },
      { property: "og:image", content: `${SITE_URL}${HERO_IMAGE_JPG}` },
      { name: "twitter:title", content: SEO_TITLE },
      { name: "twitter:description", content: SEO_DESCRIPTION },
      { name: "twitter:image", content: `${SITE_URL}${HERO_IMAGE_JPG}` },
    ],
    links: [
      { rel: "canonical", href: CANONICAL },
      {
        rel: "preload",
        as: "image",
        href: "/images/holiday/hempston-holiday-gift-box-960.avif",
        imageSrcSet: heroImageSrcSet("avif"),
        imageSizes: HERO_IMAGE_SIZES,
        type: "image/avif",
        fetchPriority: "high",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: HOLIDAY_PAGE_NAME,
          description: SEO_DESCRIPTION,
          url: `${SITE_URL}${HOLIDAY_PATH}`,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(
          breadcrumbSchema([
            { name: "Home", item: "/" },
            { name: HOLIDAY_PAGE_NAME, item: HOLIDAY_PATH },
          ]),
        ),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(faqPageSchema([...HOLIDAY_FAQ])),
      },
    ],
  }),
  component: HolidayCertificatesPage,
});
