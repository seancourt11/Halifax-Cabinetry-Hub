/**
 * ISOLATED HOOK for a future hosted checkout.
 *
 * This is the only module that may later return a payment redirect, for example
 * Stripe Checkout or a Stripe Payment Link. It does not import a payment SDK,
 * read a payment secret, or contact a payment provider.
 *
 * Today it always reports that checkout is not configured. The buy form stays
 * a request to buy: staff get an email, and no money is taken.
 *
 * When a provider is added, change hostedCheckoutForTier only:
 * 1. Create the hosted session on the server. Keep the secret in the host
 *    environment, never in this public repository.
 * 2. Return { ready: true, redirectUrl } only for an https URL on that
 *    provider's domain.
 * 3. Do not collect card numbers in this app.
 */

export type HostedCheckout =
  { ready: false; reason: "not_configured" } | { ready: true; redirectUrl: string };

export type PublicCheckout = { ready: false } | { ready: true; redirectUrl: string };

export function hostedCheckoutForTier(_tierId: string): HostedCheckout {
  return { ready: false, reason: "not_configured" };
}

/** Drops anything that is not a plain https URL before it can reach the browser. */
export function safeCheckoutRedirect(result: HostedCheckout): PublicCheckout {
  if (!result.ready) return { ready: false };
  try {
    const url = new URL(result.redirectUrl);
    if (url.protocol !== "https:") return { ready: false };
    if (url.username || url.password) return { ready: false };
    return { ready: true, redirectUrl: url.href };
  } catch {
    return { ready: false };
  }
}
