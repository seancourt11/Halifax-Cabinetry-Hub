import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { handleHolidayBuy } from "@/lib/holiday-handlers";

export const Route = createFileRoute("/api/holiday-certificates/buy")({
  server: {
    handlers: {
      POST: ({ request }) => handleHolidayBuy(request),
    },
  },
});
