export type AnalyticsEvent = { url: string };

/** Drop query strings and fragments so page views cannot carry form values or tokens. */
export function stripAnalyticsEvent<T extends AnalyticsEvent>(event: T): T | null {
  try {
    const url = new URL(event.url, "https://www.hempstonhome.com");
    url.search = "";
    url.hash = "";
    return { ...event, url: `${url.origin}${url.pathname}` };
  } catch {
    return null;
  }
}
