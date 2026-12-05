import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { handleHolidayEntry } from "@/lib/holiday-handlers";

export const Route = createFileRoute("/api/holiday-certificates/entry")({
  server: {
    handlers: {
      POST: ({ request }) => handleHolidayEntry(request),
    },
  },
});
