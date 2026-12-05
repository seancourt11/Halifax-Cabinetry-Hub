import { Bath, ChefHat, Columns3, LayoutPanelTop, Ruler } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HolidayBuyForm } from "@/components/holiday-buy-form";
import { HolidayEntryForm } from "@/components/holiday-entry-form";
import { ResponsiveImg } from "@/components/responsive-img";
import { VisibleFaq } from "@/components/visible-faq";
import { hostedCheckoutForTier } from "@/lib/holiday-checkout";
import peterLoweKitchen from "@/assets/projects/dba-pl-kitchen-1.jpg";
import heroKitchen from "@/assets/projects/dba-pl-island-kitchen.jpg";
import kentIsland from "@/assets/projects/dba-kent-kitchen-1.jpg";
import dieppeBuiltIns from "@/assets/projects/moncton-built-ins-fireplace-wall.jpg";
import henHouseVanity from "@/assets/projects/reeded-oak-vanity.jpg";
import {
  BUILT_INS_NOTE,
  CARD_CHECKOUT_URLS,
  CERTIFICATE_FINE_PRINT,
  CERTIFICATE_INTRO,
  CHARITY_BODY,
  CHEQUE_PAYEE,
  ETRANSFER_EMAIL,
  DRAW_BUY_LINE,
  DRAW_ELIGIBILITY,
  DRAW_ENTRY_LINE,
  DRAW_INTRO,
  GIFT_USES,
  HOLIDAY_FAQ,
  HOLIDAY_GOLD,
  HOLIDAY_HERO,
  type HolidayTierId,
  HOLIDAY_PRIZES,
  HOLIDAY_RULES_PATH,
  HOLIDAY_TIERS,
  HOW_IT_WORKS,
  PRICE_LOCK_LABEL,
  RULES_SUMMARY,
  WHY_HEMPSTON,
  formatDollars,
} from "@/data/holiday-certificates";

const prizeVanity = "/images/vanities/recent/oak-multi-drawer-vanity-marble-top.webp";

const hairline =
  "inline-flex min-h-12 items-center justify-center border px-6 text-center text-[11px] font-medium uppercase tracking-[0.2em]";

const BURGUNDY = "#5C2430";
const CREAM = "#F7F1E8";
const INK = "#1A1614";
const PINE = "#1E3A32";

const tierPhotos: Record<HolidayTierId, { src: string; alt: string }> = {
  "500": {
    src: henHouseVanity,
    alt: "Reeded white oak vanity with a marble counter, built for Hen House",
  },
  "1500": {
    src: dieppeBuiltIns,
    alt: "Painted built-in cabinets and a fireplace surround for a home in Dieppe, New Brunswick",
  },
  "5000": {
    src: peterLoweKitchen,
    alt: "House on Peter Lowe: open kitchen with a timber ceiling, dark island, and brick backsplash",
  },
};

const giftUseIcons = [Ruler, Bath, LayoutPanelTop, ChefHat, Columns3] as const;

export function HolidayCertificatesPage() {
  return (
    <div className="min-h-screen bg-background">
      <p className="bg-foreground px-5 py-3 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-background">
        Preview only. This page is not published.
      </p>
      <SiteHeader />

      <section className="relative min-h-[70vh] bg-[oklch(0.14_0_0)] text-white">
        <ResponsiveImg
          src={heroKitchen}
          sizes="100vw"
          alt={HOLIDAY_HERO.imageAlt}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
        <div className="relative mx-auto flex min-h-[70vh] max-w-6xl items-end px-5 py-16 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <p
              className="text-[11px] font-medium uppercase tracking-[0.28em]"
              style={{ color: HOLIDAY_GOLD }}
            >
              {HOLIDAY_HERO.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight text-white sm:text-6xl">
              {HOLIDAY_HERO.h1}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90">
              {HOLIDAY_HERO.sub}
            </p>
            {PRICE_LOCK_LABEL ? (
              <p className="mt-3 text-sm text-white/80">{PRICE_LOCK_LABEL}</p>
            ) : null}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#request" className={`${hairline} border-white bg-white text-black`}>
                {HOLIDAY_HERO.primaryCta}
              </a>
              <a href="#free-entry" className={`${hairline} border-white text-white`}>
                {HOLIDAY_HERO.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        id="certificates"
        className="relative scroll-mt-24 overflow-hidden px-5 py-16 sm:px-8 sm:py-24"
        style={{ backgroundColor: PINE, color: CREAM }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.85) 1px, transparent 1.4px)",
            backgroundSize: "72px 72px",
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <h2 className="font-display text-4xl sm:text-5xl">Three gift certificates</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/85">
            {CERTIFICATE_INTRO}
          </p>
          {BUILT_INS_NOTE ? <p className="mt-3 text-sm">{BUILT_INS_NOTE}</p> : null}
          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {HOLIDAY_TIERS.map((tier) => {
              const photo = tierPhotos[tier.id];
              return (
                <li
                  key={tier.id}
                  className="relative flex flex-col pt-4 shadow-lg"
                  style={{ backgroundColor: CREAM, color: INK }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-0 z-10 h-4 w-16 -translate-x-1/2"
                  >
                    <span
                      className="absolute left-0 top-1 h-5 w-7 -rotate-12"
                      style={{ backgroundColor: BURGUNDY }}
                    />
                    <span
                      className="absolute right-0 top-1 h-5 w-7 rotate-12"
                      style={{ backgroundColor: BURGUNDY }}
                    />
                    <span
                      className="absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full"
                      style={{ backgroundColor: HOLIDAY_GOLD }}
                    />
                  </div>
                  <p
                    className="px-5 py-2 text-center text-[11px] font-medium uppercase tracking-[0.22em]"
                    style={{ backgroundColor: BURGUNDY, color: CREAM }}
                  >
                    Hempston Home
                  </p>
                  <ResponsiveImg
                    src={photo.src}
                    alt={photo.alt}
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    loading="eager"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col px-5 py-6">
                    <p
                      className="text-[11px] font-medium uppercase tracking-[0.18em]"
                      style={{ color: BURGUNDY }}
                    >
                      {tier.name}
                    </p>
                    <p className="mt-3 text-sm">You pay {formatDollars(tier.price)}</p>
                    <h3 className="mt-2 font-display text-3xl">{tier.towards}</h3>
                    {tier.includesDraw ? (
                      <p className="mt-4 text-sm" style={{ color: BURGUNDY }}>
                        {DRAW_ENTRY_LINE}
                      </p>
                    ) : null}
                    <p className="mt-8 flex gap-4 text-sm">
                      <span className="flex-1 border-b pb-1" style={{ borderColor: `${INK}33` }}>
                        To
                      </span>
                      <span className="flex-1 border-b pb-1" style={{ borderColor: `${INK}33` }}>
                        From
                      </span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-white/80">
            {CERTIFICATE_FINE_PRINT}
          </p>
        </div>
      </section>

      <section id="gift-uses" className="border-t border-border px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-4xl text-foreground sm:text-5xl">
            What your gift can go towards
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {GIFT_USES.map((item, index) => {
              const Icon = giftUseIcons[index];
              return (
                <li key={item} className="flex gap-4 border border-border p-5">
                  <Icon aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" strokeWidth={1.25} />
                  <p className="font-display text-2xl leading-snug text-foreground">{item}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        id="draw"
        className="scroll-mt-24 border-t border-border px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-4xl text-foreground sm:text-5xl">
            Win towards your dream kitchen: the prize draw
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed">{DRAW_INTRO}</p>
          <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-2">
            <ResponsiveImg
              src={prizeVanity}
              alt="Oak multi-drawer double vanity with brass knobs and a marble countertop"
              width={848}
              height={480}
              loading="lazy"
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="h-56 w-full object-cover sm:h-72 lg:h-full"
            />
            <ul className="grid gap-3">
              {HOLIDAY_PRIZES.map((prize) => (
                <li key={prize.id} className="border border-border px-5 py-4">
                  <p
                    className="text-[11px] font-medium uppercase tracking-[0.18em]"
                    style={{ color: HOLIDAY_GOLD }}
                  >
                    {prize.place}
                  </p>
                  <p className="mt-2 text-base">{prize.label}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8 max-w-3xl text-sm leading-relaxed">
            <p className="font-medium">How to enter:</p>
            <ul className="mt-3 grid gap-2">
              <li>{DRAW_BUY_LINE}</li>
              <li>
                No purchase necessary: enter for free by sending us your house plans, your kitchen
                design package, a sketch or photos of your current kitchen, or a short written
                description of your kitchen project. It takes about two minutes.
              </li>
            </ul>
            <p className="mt-4">{DRAW_ELIGIBILITY}</p>
            <p className="mt-4">
              <a href={HOLIDAY_RULES_PATH} className="underline">
                Read the full contest rules.
              </a>
            </p>
          </div>
        </div>
      </section>

      {CHARITY_BODY ? (
        <section className="border-t border-border px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-4xl text-foreground">Giving back</h2>
            <p className="mt-4 text-base leading-relaxed">{CHARITY_BODY}</p>
          </div>
        </section>
      ) : null}

      <section id="how-it-works" className="border-t border-border px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-4xl text-foreground">How it works</h2>
          <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-2">
            <div className="relative min-h-72">
              <ResponsiveImg
                src={kentIsland}
                alt="House on Kent: inset kitchen with a white oak island and a corner window"
                loading="lazy"
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <ol className="grid content-center gap-6">
              {HOW_IT_WORKS.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[auto_1fr] gap-4">
                  <span className="font-display text-3xl" style={{ color: HOLIDAY_GOLD }}>
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-medium">{step.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {step.body}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-[oklch(0.14_0_0)] px-5 py-16 text-white sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl">Why Hempston</h2>
          <p className="mt-4 text-base leading-relaxed text-white/85">{WHY_HEMPSTON}</p>
          <a href="/contact" className={`${hairline} mt-8 border-white text-white`}>
            Book a Consultation
          </a>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl text-foreground">FAQ</h2>
          <VisibleFaq
            items={[...HOLIDAY_FAQ]}
            className="mt-6"
            questionClassName="font-display text-2xl"
            answerClassName="mt-2 text-sm leading-relaxed text-muted-foreground"
          />
        </div>
      </section>

      <section
        id="payment"
        className="scroll-mt-24 border-t border-border px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl text-foreground">Pay by card</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Card payment opens on the payment host. We do not collect card numbers on this site.
          </p>
          <ul className="mt-6 grid gap-3">
            {HOLIDAY_TIERS.map((tier) => {
              const checkout = hostedCheckoutForTier(tier.id);
              const label = `Pay by card, ${tier.name}`;
              return (
                <li key={tier.id}>
                  {checkout.ready ? (
                    <a href={checkout.redirectUrl} className={`${hairline} border-foreground`}>
                      {label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className={`${hairline} cursor-not-allowed border-border text-muted-foreground`}
                    >
                      {label}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {Object.values(CARD_CHECKOUT_URLS).every((url) => !url) ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Pay by card stays closed until a hosted payment link is set.
            </p>
          ) : null}
          <h3 className="mt-10 font-display text-2xl">e-Transfer</h3>
          <p className="mt-3 text-sm leading-relaxed">
            Send an e-Transfer to {ETRANSFER_EMAIL}. Include your name and the certificate you are
            buying.
          </p>
          <h3 className="mt-8 font-display text-2xl">Cheque</h3>
          <p className="mt-3 text-sm leading-relaxed">
            Mail a cheque payable to {CHEQUE_PAYEE}. Include your name and the certificate you are
            buying.
          </p>
        </div>
      </section>

      <section
        id="request"
        className="scroll-mt-24 border-t border-border bg-secondary px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-2xl">
          <HolidayBuyForm />
        </div>
      </section>

      <section
        id="free-entry"
        className="scroll-mt-24 border-t border-border px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-2xl">
          <HolidayEntryForm />
        </div>
      </section>

      <section className="border-t border-border px-5 py-12 sm:px-8">
        <div className="mx-auto grid max-w-3xl gap-4 text-xs leading-relaxed text-muted-foreground">
          {RULES_SUMMARY.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p>
            <a href={HOLIDAY_RULES_PATH} className="underline">
              hempstonhome.com/holiday-certificates/rules
            </a>
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
