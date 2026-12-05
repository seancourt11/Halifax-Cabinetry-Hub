import { createFileRoute } from "@tanstack/react-router";
import { HolidayCertificatesPage } from "@/components/holiday-certificates-page";
import { SEO_DESCRIPTION, SEO_TITLE } from "@/data/holiday-certificates";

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
  }),
  component: HolidayCertificatesPage,
});
