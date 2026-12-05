import { Analytics } from "@vercel/analytics/react";
import { useRouterState } from "@tanstack/react-router";
import { stripAnalyticsEvent } from "@/lib/analytics-privacy";

/**
 * Cookieless Vercel Web Analytics. Route changes are counted from the TanStack
 * router. Query strings are removed before anything is sent.
 */
export function VercelAnalytics() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const routeId = useRouterState({
    select: (s) => s.matches.at(-1)?.routeId ?? s.location.pathname,
  });

  return (
    <Analytics
      framework="tanstack-start"
      path={pathname}
      route={routeId}
      beforeSend={stripAnalyticsEvent}
    />
  );
}
