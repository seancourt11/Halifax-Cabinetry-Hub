import { Bath, ChefHat, Columns3, LayoutPanelTop, Ruler } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HolidayBuyForm } from "@/components/holiday-buy-form";
import { HolidayEntryForm } from "@/components/holiday-entry-form";
import { ResponsiveImg } from "@/components/responsive-img";
import { VisibleFaq } from "@/components/visible-faq";
import { hostedCheckoutForTier } from "@/lib/holiday-checkout";
import peterLoweKitchen from "@/assets/projects/dba-pl-kitchen-1.jpg";
import kentIsland from "@/assets/projects/dba-kent-kitchen-1.jpg";
import dieppeBuiltIns from "@/assets/projects/moncton-built-ins-fireplace-wall.jpg";
import henHouseVanity from "@/assets/projects/reeded-oak-vanity.jpg";
import {
  BUILT_INS_NOTE,
  CARD_CHECKOUT_URLS,
  CERTIFICATE_FINE_PRINT,
  CERTIFICATE_INTRO,
  CHARITY_BODY,
  DRAW_AUTO_LINE,
  DRAW_BASE_LIMIT,
  DRAW_BONUS_AFTER,
  DRAW_BONUS_BEFORE,
  DRAW_BONUS_NAME,
  DRAW_EYEBROW,
  DRAW_SUBLINE,
  DRAW_FINE_PRINT,
  DRAW_PLAN_DELIVERY,
  DRAW_PLAN_LINE,
  HERO_IMAGE_HEIGHT,
  HERO_IMAGE_JPG,
  HERO_IMAGE_SIZES,
  HERO_IMAGE_WIDTH,
  GIFT_USES,
  HOLIDAY_FAQ,
  HOLIDAY_HERO,
  type HolidayTierId,
  HOLIDAY_PRIZES,
  HOLIDAY_RULES_PATH,
  HOLIDAY_TIERS,
  HOW_IT_WORKS,
  META_DISCLAIMER,
  PAYMENT_CARD_CLOSED,
  PAYMENT_CARD_NOTE,
  PAYMENT_CHEQUE,
  PAYMENT_ETRANSFER,
  PRICE_LOCK_LABEL,
  RULES_SUMMARY,
  WHY_HEMPSTON,
  formatDollars,
  heroImageSrcSet,
} from "@/data/holiday-certificates";
import { INSTAGRAM_URL } from "@/lib/site";

const prizeVanity = "/images/vanities/recent/oak-multi-drawer-vanity-marble-top.webp";

const hairline =
  "inline-flex min-h-12 items-center justify-center border px-6 text-center text-[11px] font-medium uppercase tracking-[0.2em]";

const PAGE = "#121212";
const BRASS = "#A8864A";

function SectionTitle({ title, italic }: { title: string; italic?: string }) {
  return (
    <h2 className="font-display text-4xl font-light leading-[1.05] text-white sm:text-6xl">
      {title}
      {italic ? (
        <span className="mt-3 block text-3xl font-light italic sm:text-4xl">{italic}</span>
      ) : null}
    </h2>
  );
}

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

const giftUseIcons = [ChefHat, LayoutPanelTop, Bath, Ruler, Columns3] as const;

export function HolidayCertificatesPage() {
  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: PAGE }}>
      <SiteHeader />

      <section className="lg:grid lg:min-h-[88vh] lg:grid-cols-2" style={{ backgroundColor: PAGE }}>
        <div className="relative min-h-[72vh] lg:col-start-2 lg:row-start-1 lg:min-h-[88vh]">
          <picture>
            <source type="image/avif" srcSet={heroImageSrcSet("avif")} sizes={HERO_IMAGE_SIZES} />
            <source type="image/webp" srcSet={heroImageSrcSet("webp")} sizes={HERO_IMAGE_SIZES} />
            <img
              src={HERO_IMAGE_JPG}
              srcSet={heroImageSrcSet("jpg")}
              sizes={HERO_IMAGE_SIZES}
              width={HERO_IMAGE_WIDTH}
              height={HERO_IMAGE_HEIGHT}
              alt={HOLIDAY_HERO.imageAlt}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[center_62%] lg:object-[center_58%]"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/55 to-black/15 lg:bg-gradient-to-l lg:from-transparent lg:via-[#121212]/25 lg:to-[#121212]" />
        </div>
        <div className="relative z-10 flex items-end px-5 py-16 sm:px-8 sm:py-24 lg:col-start-1 lg:row-start-1 lg:items-center lg:py-32">
          <div className="max-w-xl">
            <p
              className="font-sans text-[11px] font-medium uppercase tracking-[0.28em]"
              style={{ color: BRASS }}
            >
              {HOLIDAY_HERO.eyebrow}
            </p>
            <h1 className="mt-6 font-display text-5xl font-light leading-[1.02] text-white sm:text-7xl">
              {HOLIDAY_HERO.h1Lead}
              <span className="mt-1 block italic">{HOLIDAY_HERO.h1Italic}</span>
            </h1>
            <p className="mt-5 max-w-2xl font-display text-xl font-light leading-snug text-[#F6F1E7] sm:text-3xl">
              {HOLIDAY_HERO.chance}
            </p>
            <p
              className="mt-3 font-display text-lg italic leading-relaxed sm:text-2xl"
              style={{ color: BRASS }}
            >
              {HOLIDAY_HERO.drawn}
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white sm:text-lg">
              {HOLIDAY_HERO.sale}
            </p>
            {PRICE_LOCK_LABEL ? (
              <p className="mt-6 text-sm text-white/85">{PRICE_LOCK_LABEL}</p>
            ) : null}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href="#request"
                className={`${hairline} text-white`}
                style={{ borderColor: BRASS }}
              >
                {HOLIDAY_HERO.primaryCta}
              </a>
              <a
                href="#free-entry"
                className={`${hairline} text-white`}
                style={{ borderColor: BRASS }}
              >
                {HOLIDAY_HERO.secondaryCta}
              </a>
            </div>
            <p className="mt-6 max-w-xl text-xs leading-relaxed text-white/80">
              <a href={HOLIDAY_RULES_PATH} className="underline decoration-white/40">
                {HOLIDAY_HERO.finePrint}
              </a>
            </p>
          </div>
        </div>
      </section>

      <section id="certificates" className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionTitle title="Three gift certificates" />
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-white/85">
            {CERTIFICATE_INTRO}
          </p>
          {BUILT_INS_NOTE ? <p className="mt-4 text-sm text-white/85">{BUILT_INS_NOTE}</p> : null}
          <ul className="mt-16 grid gap-8 lg:grid-cols-3">
            {HOLIDAY_TIERS.map((tier) => {
              const photo = tierPhotos[tier.id];
              return (
                <li
                  key={tier.id}
                  className="relative min-h-[34rem] overflow-hidden border"
                  style={{ borderColor: BRASS }}
                >
                  <ResponsiveImg
                    src={photo.src}
                    alt={photo.alt}
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    loading="eager"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/75 to-transparent" />
                  <div className="relative flex min-h-[34rem] flex-col justify-end p-8">
                    <p
                      className="font-sans text-[11px] font-medium uppercase tracking-[0.22em]"
                      style={{ color: BRASS }}
                    >
                      {tier.name}
                    </p>
                    <h3 className="mt-4 font-display text-3xl font-light leading-tight text-white sm:text-4xl">
                      {tier.offer}
                    </h3>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-12 max-w-3xl text-sm leading-relaxed text-white/85">
            {CERTIFICATE_FINE_PRINT}
          </p>
        </div>
      </section>

      <section id="gift-uses" className="px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-5xl">
          <SectionTitle title="What your gift can go towards" />
          <ul className="mt-16 grid gap-6 sm:grid-cols-2">
            {GIFT_USES.map((item, index) => {
              const Icon = giftUseIcons[index];
              return (
                <li key={item} className="flex gap-5 border p-8" style={{ borderColor: BRASS }}>
                  <Icon
                    aria-hidden="true"
                    className="mt-1 h-6 w-6 shrink-0"
                    strokeWidth={1.25}
                    style={{ color: BRASS }}
                  />
                  <p className="font-display text-2xl font-light leading-snug text-white">{item}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="draw" className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-white/80">
            {DRAW_EYEBROW}
          </p>
          <h2 className="mt-4 font-display text-4xl font-light leading-[1.05] text-white sm:text-6xl">
            Win towards your
            <span className="mt-1 block italic">dream kitchen</span>
          </h2>
          <p
            className="mt-5 font-display text-2xl font-light italic sm:text-3xl"
            style={{ color: BRASS }}
          >
            {DRAW_SUBLINE}
          </p>
          <div className="relative mt-12 h-64 overflow-hidden sm:h-80">
            <ResponsiveImg
              src={prizeVanity}
              alt="Oak multi-drawer double vanity with brass knobs and a marble countertop"
              width={848}
              height={480}
              loading="lazy"
              sizes="100vw"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/35 to-transparent" />
          </div>
          <ul className="divide-y divide-white/30 border-y border-white/30">
            {HOLIDAY_PRIZES.map((prize) => (
              <li
                key={prize.id}
                className="grid gap-3 py-7 sm:grid-cols-[12rem_1fr] sm:items-center sm:gap-10"
              >
                <p className="font-display text-5xl font-light leading-none text-white sm:text-6xl">
                  {formatDollars(prize.amount)}
                </p>
                <div>
                  <p
                    className="font-sans text-[11px] font-medium uppercase tracking-[0.18em]"
                    style={{ color: BRASS }}
                  >
                    {prize.place}
                  </p>
                  <p className="mt-1 text-base text-white/90">{prize.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <div id="how-to-enter" className="mt-16 max-w-3xl text-base leading-relaxed text-white">
            <p>{DRAW_PLAN_LINE}</p>
            <p className="mt-4">{DRAW_AUTO_LINE}</p>
            <p className="mt-4">{DRAW_PLAN_DELIVERY}</p>
            <p className="mt-4">
              {DRAW_BONUS_BEFORE}
              <a href={INSTAGRAM_URL} className="underline">
                {DRAW_BONUS_NAME}
              </a>
              {DRAW_BONUS_AFTER}
            </p>
            <p className="mt-4">{DRAW_BASE_LIMIT}</p>
            <div className="mt-10 space-y-4 text-sm leading-relaxed text-white/80">
              <p>{DRAW_FINE_PRINT}</p>
              <p>{META_DISCLAIMER}</p>
              <p>
                <a href={HOLIDAY_RULES_PATH} className="underline">
                  Read the full contest rules.
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {CHARITY_BODY ? (
        <section className="px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-3xl">
            <SectionTitle title="Giving back" />
            <p className="mt-8 text-base leading-relaxed text-white">{CHARITY_BODY}</p>
          </div>
        </section>
      ) : null}

      <section id="how-it-works" className="px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionTitle title="How it works" />
          <div className="relative mt-16 min-h-[28rem] overflow-hidden">
            <ResponsiveImg
              src={kentIsland}
              alt="House on Kent: inset kitchen with a white oak island and a corner window"
              loading="lazy"
              sizes="100vw"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#121212] via-[#121212]/85 to-[#121212]/25" />
            <ol className="relative grid max-w-xl gap-8 p-8 sm:p-12">
              {HOW_IT_WORKS.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[auto_1fr] gap-4">
                  <span className="font-display text-3xl font-light" style={{ color: BRASS }}>
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-white">
                      {step.title}
                    </span>
                    <span className="mt-2 block text-sm leading-relaxed text-white/85">
                      {step.body}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-3xl">
          <SectionTitle title="Why Hempston" />
          <p className="mt-8 text-base leading-relaxed text-white/85">{WHY_HEMPSTON}</p>
          <a
            href="/contact"
            className={`${hairline} mt-10 text-white`}
            style={{ borderColor: BRASS }}
          >
            Book a Consultation
          </a>
        </div>
      </section>

      <section id="faq" className="px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-3xl">
          <SectionTitle title="FAQ" />
          <VisibleFaq
            items={[...HOLIDAY_FAQ]}
            className="mt-12"
            questionClassName="font-display text-2xl font-light text-white"
            answerClassName="mt-3 text-sm leading-relaxed text-white/80"
            linkPhrase={{
              phrase: "Hempston Home",
              href: INSTAGRAM_URL,
              onlyWhen: "tag Hempston Home",
            }}
          />
        </div>
      </section>

      <section id="payment" className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-3xl">
          <SectionTitle title="Pay by card" italic="On the payment host" />
          <p className="mt-8 text-sm leading-relaxed text-white/85">{PAYMENT_CARD_NOTE}</p>
          <ul className="mt-6 grid gap-3">
            {HOLIDAY_TIERS.map((tier) => {
              const checkout = hostedCheckoutForTier(tier.id);
              const label = `Pay by card, ${tier.name}`;
              return (
                <li key={tier.id}>
                  {checkout.ready ? (
                    <a
                      href={checkout.redirectUrl}
                      className={`${hairline} text-white`}
                      style={{ borderColor: BRASS }}
                    >
                      {label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className={`${hairline} cursor-not-allowed text-white/70`}
                      style={{ borderColor: BRASS }}
                    >
                      {label}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {Object.values(CARD_CHECKOUT_URLS).every((url) => !url) ? (
            <p className="mt-4 text-sm text-white/80">{PAYMENT_CARD_CLOSED}</p>
          ) : null}
          <h3 className="mt-16 font-display text-3xl font-light text-white">e-Transfer</h3>
          <p className="mt-4 text-sm leading-relaxed text-white/85">{PAYMENT_ETRANSFER}</p>
          <h3 className="mt-12 font-display text-3xl font-light text-white">Cheque</h3>
          <p className="mt-4 text-sm leading-relaxed text-white/85">{PAYMENT_CHEQUE}</p>
        </div>
      </section>

      <section id="request" className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-2xl">
          <HolidayBuyForm />
        </div>
      </section>

      <section id="free-entry" className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-2xl">
          <HolidayEntryForm />
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-3xl gap-4 text-xs leading-relaxed text-white/75">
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
