import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HolidayBuyForm } from "@/components/holiday-buy-form";
import { HolidayEntryForm } from "@/components/holiday-entry-form";
import { ResponsiveImg } from "@/components/responsive-img";
import { VisibleFaq } from "@/components/visible-faq";
import peterLoweKitchen from "@/assets/projects/dba-pl-kitchen-1.jpg";
import heroKitchen from "@/assets/projects/dba-pl-island-kitchen.jpg";
import kentIsland from "@/assets/projects/dba-kent-kitchen-1.jpg";
import kentCoffee from "@/assets/projects/dba-kent-kitchen-2.jpg";
import dieppeBuiltIns from "@/assets/projects/moncton-built-ins-fireplace-wall.jpg";
import henHouseVanity from "@/assets/projects/reeded-oak-vanity.jpg";
import {
  BUILT_INS_NOTE,
  CERTIFICATE_FINE_PRINT,
  CERTIFICATE_INTRO,
  CHARITY_BODY,
  CHARITY_HOLD,
  DRAW_ELIGIBILITY,
  DRAW_INTRO,
  EXTRAS,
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

const tierPhotos: Record<HolidayTierId, { src: string; alt: string }> = {
  gift: {
    src: henHouseVanity,
    alt: "Reeded white oak vanity with a marble counter, built for Hen House",
  },
  upgrade: {
    src: kentCoffee,
    alt: "House on Kent: hidden coffee station in inset kitchen cabinetry",
  },
  holiday: {
    src: dieppeBuiltIns,
    alt: "Painted built-in cabinets and a fireplace surround for a home in Dieppe, New Brunswick",
  },
  priority: {
    src: peterLoweKitchen,
    alt: "House on Peter Lowe: open kitchen with a timber ceiling, dark island, and brick backsplash",
  },
};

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

      <section id="certificates" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-4xl text-foreground sm:text-5xl">
            Four certificates, one gift
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {CERTIFICATE_INTRO}
          </p>
          {BUILT_INS_NOTE ? <p className="mt-3 text-sm">{BUILT_INS_NOTE}</p> : null}
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {HOLIDAY_TIERS.map((tier) => {
              const photo = tierPhotos[tier.id];
              return (
                <li key={tier.id} className="flex flex-col border border-border">
                  <ResponsiveImg
                    src={photo.src}
                    alt={photo.alt}
                    sizes="(min-width: 640px) 40vw, 100vw"
                    loading="eager"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <p
                      className="text-[11px] font-medium uppercase tracking-[0.18em]"
                      style={{ color: HOLIDAY_GOLD }}
                    >
                      {tier.name}
                    </p>
                    <p className="mt-3 text-sm">You pay {formatDollars(tier.price)}</p>
                    <h3 className="mt-2 font-display text-3xl text-foreground">{tier.towards}</h3>
                    <p className="mt-4 text-sm leading-relaxed">{tier.includes}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {CERTIFICATE_FINE_PRINT}
          </p>
        </div>
      </section>

      <section className="border-t border-border px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl text-foreground">What the extras mean</h2>
          <ul className="mt-8 grid gap-6">
            {EXTRAS.map((item) => (
              <li key={item.title}>
                <h3 className="font-display text-2xl">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </li>
            ))}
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
              <li>
                Buy a Holiday Certificate ($1,500) or a Priority Certificate ($5,000) and you are
                entered automatically.
              </li>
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

      <section className="border-t border-border px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl text-foreground">Giving back</h2>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: HOLIDAY_GOLD }}>
            {CHARITY_HOLD}
          </p>
          <p className="mt-4 text-base leading-relaxed">{CHARITY_BODY}</p>
        </div>
      </section>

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
