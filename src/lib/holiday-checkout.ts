/**
 * ISOLATED HOOK for a future hosted checkout.
 *
 * This is the only module that may later return a payment redirect, for example
 * Stripe Checkout or a Stripe Payment Link. It does not import a payment SDK,
 * read a payment secret, or contact a payment provider. Card numbers are never
 * collected in this app.
 *
 * A Pay by card link stays disabled until CARD_CHECKOUT_URLS holds a real https
 * URL whose host is listed in CARD_CHECKOUT_HOSTS.
 */

import { CARD_CHECKOUT_HOSTS, CARD_CHECKOUT_URLS } from "../data/holiday-certificates.ts";

export type HostedCheckout =
  { ready: false; reason: "not_configured" } | { ready: true; redirectUrl: string };

export type PublicCheckout = { ready: false } | { ready: true; redirectUrl: string };

export function hostedCheckoutForTier(tierId: string): HostedCheckout {
  const raw = CARD_CHECKOUT_URLS[tierId as keyof typeof CARD_CHECKOUT_URLS];
  if (!raw) return { ready: false, reason: "not_configured" };
  const safe = safeCheckoutRedirect({ ready: true, redirectUrl: raw });
  if (!safe.ready) return { ready: false, reason: "not_configured" };
  return { ready: true, redirectUrl: safe.redirectUrl };
}

/** Drops anything that is not https on an allowlisted host before it can reach the browser. */
export function safeCheckoutRedirect(
  result: HostedCheckout,
  hosts: readonly string[] = CARD_CHECKOUT_HOSTS,
): PublicCheckout {
  if (!result.ready) return { ready: false };
  try {
    const url = new URL(result.redirectUrl);
    if (url.protocol !== "https:") return { ready: false };
    if (url.username || url.password) return { ready: false };
    const host = url.hostname.toLowerCase();
    if (!hosts.some((allowed) => allowed.toLowerCase() === host)) return { ready: false };
    return { ready: true, redirectUrl: url.href };
  } catch {
    return { ready: false };
  }
}
