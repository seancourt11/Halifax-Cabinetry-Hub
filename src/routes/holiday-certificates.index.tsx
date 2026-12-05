import { createFileRoute } from "@tanstack/react-router";
import { HolidayCertificatesPage } from "@/components/holiday-certificates-page";

/**
 * Unlisted preview. robots noindex is set here and again with X-Robots-Tag in vercel.json.
 */
export const Route = createFileRoute("/holiday-certificates/")({
  head: () => ({
    meta: [
      { title: "Holiday Kitchen Certificates (preview) | Hempston Home" },
      {
        name: "description",
        content:
          "Preview placeholder for Hempston Home holiday kitchen certificates. Not a public offer yet.",
      },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { name: "googlebot", content: "noindex, nofollow, noarchive" },
    ],
  }),
  component: HolidayCertificatesPage,
});
