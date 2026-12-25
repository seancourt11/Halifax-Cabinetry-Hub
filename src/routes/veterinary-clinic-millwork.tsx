import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StickyConsultationCTA } from "@/components/sticky-consultation-cta";
import { VisibleFaq } from "@/components/visible-faq";
import { ResponsiveImg } from "@/components/responsive-img";
import { HeroPhoto } from "@/components/hero-photo";
import { heroImagePreload } from "@/lib/image-srcset";
import { monctonFireplaceHero } from "@/lib/hero-photos";
import {
  breadcrumbSchema,
  faqPageSchema,
  imageObjectGraph,
  serviceSchema,
  SITE_URL,
} from "@/lib/schema";
import { EMAIL, LEAD_TIME_LABEL, PHONE_DISPLAY, PHONE_TEL, WARRANTY_LABEL } from "@/lib/site";
import receptionImg from "@/assets/projects/grey-oak-bar-pantry.jpg";
import examImg from "@/assets/projects/md-laundry-cabinetry.jpg";
import treatmentImg from "@/assets/projects/gh-butler-pantry-glass.jpg";
import surgicalImg from "@/assets/projects/crombie-warm-oak-stairwell.jpg";
import shopImg from "@/assets/projects/white-oak-cabinet-detail.jpg";

const PAGE_TITLE = "Veterinary Clinic Millwork Halifax | Hempston Home";
const PAGE_DESC =
  "Custom veterinary clinic millwork, exam room cabinets, reception desks and animal hospital casework. Built in Canada. Shop drawings, fabrication and install across Atlantic Canada.";
const CANONICAL = `${SITE_URL}/veterinary-clinic-millwork`;
const heroImg = monctonFireplaceHero.src;
const ABSOLUTE_IMAGE = `${SITE_URL}${heroImg}`;

const H1 = "Who builds veterinary clinic millwork in Halifax and Atlantic Canada?";
const LEAD =
  "Hempston Home designs and builds custom veterinary cabinetry, reception desks, exam room cabinets and animal hospital casework. Built in Canada. We prepare shop drawings, fabricate in house, and install across Atlantic Canada and coast to coast.";

const faqs = [
  {
    q: H1,
    a: LEAD,
  },
  {
    q: "Which finishes stand up to veterinary clinic disinfectants?",
    a: "Exam and treatment rooms need non-porous, chemical-resistant surfaces. We specify compact laminate, solid surface or quartz counters, sealed edges, and finishes that tolerate the disinfectants your clinic already uses. Bring the product list to the consult so the finish schedule matches daily wipe-down, not a residential kitchen spec.",
  },
  {
    q: "How do you keep exam room cabinets sanitary and easy to mop?",
    a: "We detail seamless solid-surface or compact laminate tops with integrated cove backsplashes, wall-hung or sealed toe-kick bases, and as few open joints as the layout allows. Glove and supply dispensers, waste openings, and sharps drop zones are drawn into the cabinet so staff are not adding aftermarket boxes on install day.",
  },
  {
    q: "Can pharmacy drawers and uppers be locked for controlled substances?",
    a: "Yes. Treatment and pharmacy packages can include lockable drawers and uppers, restricted access hardware, and pass-through cabinets between rooms. Your architect, clinic owner, and local rules decide the security level. We draw the locks, hinges, and interior fittings into the shop drawings before fabrication.",
  },
  {
    q: "How moisture-resistant can treatment, lab and sink casework be?",
    a: "Wet rooms need waterproof or moisture-resistant cores, PVC or matching edgeband, and stainless sink integration where the spec calls for it. Phenolic, marine-grade plywood, and compact laminate options are reviewed against splash, mop water, and chemical exposure. We do not treat a residential plywood box as clinic casework.",
  },
  {
    q: "What is the lead time for veterinary clinic millwork?",
    a: `Commercial packages are scheduled after architectural review and shop drawing sign-off. Typical Hempston cabinetry commissions take ${LEAD_TIME_LABEL} from first consultation to install. Clinic work can sit inside or outside that window depending on hardware, solid surface, lockable pharmacy fittings, and site access. We quote the schedule with the drawings.`,
  },
  {
    q: "Do you work with architects, interior designers and general contractors?",
    a: "Yes. We work from architectural drawings, issue shop drawings for review, and join trade coordination on blocking, plumbing, electrical, and finish sequencing. Clinic owners can also start with a floor plan and a list of rooms. See How we work for the consult and drawing process.",
  },
  {
    q: "Can a clinic stay open during a phased renovation?",
    a: "Often yes, if the rooms can be isolated. We plan fabrication and install in phases so reception, exam, or treatment can move one zone at a time. After-hours or weekend install windows are discussed once we know patient flow, noise limits, and how long each room can be offline.",
  },
];

const rooms = [
  {
    id: "reception",
    eyebrow: "01 Reception",
    title: "Reception desks and waiting areas",
    image: receptionImg,
    alt: "Grey-stained oak cabinetry with a bar and pantry run, used here as a millwork reference for a reception counter",
    caption:
      "Hempston millwork from a residential bar and pantry. Shown as a construction and finish reference, not a veterinary clinic install.",
    body: "A veterinary reception desk has to take leashes, wet paws, payments, and two species that should not lock eyes if the plan can avoid it. We build custom veterinary cabinetry for the front of house: durable solid-surface or quartz counters, scratch- and urine-resistant kick plates, leash hooks, and concealed POS and cable management so the desk stays wipeable.",
    bullets: [
      "Separate dog and cat sightlines where the floor plan allows",
      "Scratch- and urine-resistant kick plates on the public face",
      "Solid-surface or quartz counters that wipe clean",
      "Leash hooks, bag storage, and concealed POS and cable runs",
    ],
  },
  {
    id: "exam-rooms",
    eyebrow: "02 Exam rooms",
    title: "Veterinary exam room cabinets",
    image: examImg,
    alt: "Custom inset laundry cabinetry with a drawer bank, used here as a millwork reference for exam room storage",
    caption:
      "Hempston inset cabinetry from a laundry room. Shown as a storage and hardware reference, not a veterinary exam room.",
    body: "Exam rooms are cleaned between patients. Veterinary exam room cabinets need hygienic, seamless solid-surface or compact laminate countertops with integrated cove backsplashes, chemical- and disinfectant-resistant finishes, and wall-hung or sealed toe-kick bases for mop-down sanitation. Waste and sharps drop zones, plus glove and supply dispensers, belong in the cabinet drawing.",
    bullets: [
      "Seamless tops with integrated cove backsplashes",
      "Disinfectant-resistant finishes matched to clinic products",
      "Wall-hung or sealed toe-kick bases for mop-down floors",
      "Integrated waste, sharps, glove and supply zones",
    ],
  },
  {
    id: "treatment-pharmacy-lab",
    eyebrow: "03 Treatment, pharmacy and lab",
    title: "Treatment, pharmacy and lab casework",
    image: treatmentImg,
    alt: "Glass-front butler pantry cabinetry with fitted uppers, used here as a millwork reference for lab and pharmacy storage",
    caption:
      "Hempston butler pantry cabinetry. Shown as a fitted-storage reference, not a veterinary lab or pharmacy.",
    body: "Animal hospital casework behind the exam rooms sees water, stains, and controlled inventory. We build treatment, pharmacy and lab runs with waterproof or moisture-resistant cores, including phenolic, marine-grade, and PVC-edgeband options, stainless sink integration, lockable controlled-substance pharmacy drawers and uppers, pass-through cabinets, and specimen or lab benching.",
    bullets: [
      "Moisture-resistant cores and sealed edges for wet rooms",
      "Stainless sink integration coordinated with plumbing",
      "Lockable pharmacy drawers and uppers",
      "Pass-through cabinets and specimen or lab benching",
    ],
  },
  {
    id: "surgical-isolation-boarding",
    eyebrow: "04 Prep, isolation and boarding",
    title: "Surgical prep, isolation and boarding support",
    image: surgicalImg,
    alt: "Warm oak stairwell millwork and panelling by Hempston, used here as an architectural millwork reference",
    caption:
      "Hempston architectural millwork and stair panelling. Shown as a fabrication reference, not a surgical suite.",
    body: "Prep, isolation, and boarding support millwork has to sanitize quickly and survive constant door traffic. We specify easy-sanitize, non-porous surfaces and commercial-grade soft-close hardware. Shop drawings and CNC-cut parts keep reveals, hardware, and service access consistent from room to room.",
    bullets: [
      "Non-porous surfaces that wipe down between uses",
      "Commercial-grade soft-close hinges and runners",
      "Shop drawings reviewed before fabrication",
      "CNC-cut casework with consistent reveals and hardware",
    ],
  },
];

const processSteps = [
  {
    n: "01",
    title: "Architectural review and shop drawings",
    body: "We review architectural plans, clinic workflow, disinfectant lists, and hardware notes. Shop drawings cover plans, elevations, sections, lockable storage, sink cut-outs, and cable paths. You, your architect, or your GC sign off before anything is cut.",
  },
  {
    n: "02",
    title: "In-house fabrication",
    body: "Casework is fabricated in house in Halifax, then pre-staged so rooms, fillers, and hardware are checked before the truck leaves. Built in Canada. Finish samples are approved under the light the clinic will actually use.",
  },
  {
    n: "03",
    title: "Delivery and installation",
    body: "We deliver and install across Atlantic Canada and coast to coast, with select projects in Toronto and Los Angeles. Toronto and the Long Beach area are facilities and service bases. Install can be phased when a clinic needs to stay open.",
  },
];

const gallery = [
  {
    src: receptionImg,
    alt: "Grey-stained oak cabinetry with a bar and pantry run",
    caption: "Residential bar and pantry millwork, used as a reception counter reference",
    name: "Grey oak bar and pantry millwork",
    width: 1440,
    height: 1920,
  },
  {
    src: examImg,
    alt: "Custom inset laundry cabinetry with a drawer bank",
    caption: "Inset laundry cabinetry, used as an exam room storage reference",
    name: "Inset laundry cabinetry",
    width: 1068,
    height: 1600,
  },
  {
    src: treatmentImg,
    alt: "Glass-front butler pantry cabinetry with fitted uppers",
    caption: "Butler pantry cabinetry, used as a lab and pharmacy storage reference",
    name: "Butler pantry cabinetry",
    width: 1527,
    height: 1280,
  },
  {
    src: shopImg,
    alt: "White oak cabinet door and casework detail",
    caption: "White oak casework detail from the Hempston shop",
    name: "White oak cabinet detail",
    width: 1440,
    height: 1920,
  },
];

export const Route = createFileRoute("/veterinary-clinic-millwork")({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESC },
      {
        name: "keywords",
        content:
          "veterinary clinic millwork, custom veterinary cabinetry, vet clinic reception desk, veterinary exam room cabinets, animal hospital casework, commercial millwork Halifax, commercial millwork Atlantic Canada, commercial millwork Canada",
      },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL },
      { property: "og:image", content: ABSOLUTE_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESC },
      { name: "twitter:image", content: ABSOLUTE_IMAGE },
    ],
    links: [{ rel: "canonical", href: CANONICAL }, heroImagePreload(heroImg)],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          breadcrumbSchema([
            { name: "Home", item: "/" },
            { name: "Services", item: "/services" },
            { name: "Veterinary Clinic Millwork", item: "/veterinary-clinic-millwork" },
          ]),
        ),
      },
      { type: "application/ld+json", children: JSON.stringify(faqPageSchema(faqs)) },
      {
        type: "application/ld+json",
        children: JSON.stringify(
          imageObjectGraph(
            gallery.map((photo) => ({
              url: `${SITE_URL}${photo.src}`,
              caption: photo.caption,
              name: photo.name,
              width: photo.width,
              height: photo.height,
            })),
          ),
        ),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(
          serviceSchema({
            name: "Veterinary Clinic Millwork",
            description: PAGE_DESC,
            url: CANONICAL,
            areaServed: [
              { "@type": "City", name: "Halifax" },
              { "@type": "AdministrativeArea", name: "Nova Scotia" },
              { "@type": "AdministrativeArea", name: "Atlantic Canada" },
              { "@type": "City", name: "Toronto" },
              { "@type": "City", name: "Los Angeles" },
              { "@type": "Country", name: "Canada" },
              { "@type": "Country", name: "United States" },
            ],
          }),
        ),
      },
    ],
  }),
  component: VeterinaryClinicMillworkPage,
});

function VeterinaryClinicMillworkPage() {
  return (
    <div className="min-h-screen bg-[oklch(0.14_0_0)] text-white">
      <SiteHeader />

      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <HeroPhoto
            src={heroImg}
            width={monctonFireplaceHero.width}
            height={monctonFireplaceHero.height}
            alt="Custom painted built-in cabinets and fireplace surround, used as an architectural millwork reference"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.14_0_0)]/50 via-[oklch(0.14_0_0)]/75 to-[oklch(0.14_0_0)]" />
        </div>
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36">
          <nav
            aria-label="Breadcrumb"
            className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/70"
          >
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2 opacity-60">/</span>
            <Link to="/services" className="hover:text-white">
              Services
            </Link>
            <span className="mx-2 opacity-60">/</span>
            <span className="text-white">Veterinary clinic millwork</span>
          </nav>
          <h1 className="mt-8 max-w-4xl font-display text-4xl font-light uppercase leading-[1.05] tracking-[0.04em] text-white sm:text-6xl">
            {H1}
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/80">{LEAD}</p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center border border-white bg-white px-8 py-4 text-[11px] font-medium uppercase tracking-[0.28em] text-[oklch(0.14_0_0)] transition-colors hover:bg-transparent hover:text-white"
            >
              Book a Consultation
            </Link>
            <a
              href={PHONE_TEL}
              className="inline-flex items-center justify-center border border-white/30 px-8 py-4 text-[11px] font-medium uppercase tracking-[0.28em] text-white transition-colors hover:border-white"
            >
              Call {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[oklch(0.98_0_0)] py-20 text-[oklch(0.15_0_0)]">
        <div className="mx-auto grid max-w-6xl gap-16 px-5 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-black/60">
              Commercial millwork
            </p>
            <h2 className="mt-5 font-display text-3xl font-light uppercase tracking-[0.04em] sm:text-4xl">
              Custom veterinary cabinetry for working clinics
            </h2>
            <div className="mt-6 space-y-5 text-sm leading-relaxed text-black/75">
              <p>
                Veterinary clinic millwork is commercial casework first. Reception, exam, treatment,
                pharmacy, lab, prep, isolation, and boarding each ask for different cores, edges,
                locks, and cleaning details. Hempston Home builds that millwork as one coordinated
                package, not a stack of residential cabinets dropped into a clinic.
              </p>
              <p>
                Clinic owners, architects, and general contractors use this page to brief a vet
                clinic reception desk, veterinary exam room cabinets, and animal hospital casework.
                For the wider design and install process, see{" "}
                <Link to="/services" className="underline">
                  cabinetry services
                </Link>{" "}
                and{" "}
                <Link to="/work-with-us" className="underline">
                  how we work
                </Link>
                .
              </p>
            </div>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-black/60">
              What a clinic package can include
            </p>
            <h2 className="mt-5 font-display text-3xl font-light uppercase tracking-[0.04em] sm:text-4xl">
              Rooms we draw and build
            </h2>
            <ul className="mt-8 space-y-4">
              {[
                "Reception desks and waiting millwork",
                "Exam room cabinets and nurse stations",
                "Treatment, pharmacy and lab casework",
                "Surgical prep, isolation and boarding support",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-black/80"
                >
                  <span className="mt-2 h-px w-4 shrink-0 bg-black/40" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-black/70">
              Finish and hardware options live on{" "}
              <Link to="/products/colours-finishes" className="underline">
                colours and finishes
              </Link>{" "}
              and{" "}
              <Link to="/products/brands" className="underline">
                brands we work with
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {rooms.map((room, index) => {
        const light = index % 2 === 0;
        return (
          <section
            key={room.id}
            id={room.id}
            className={
              light
                ? "border-t border-white/10 bg-[oklch(0.98_0_0)] py-20 text-[oklch(0.15_0_0)]"
                : "border-t border-white/10 py-20"
            }
          >
            <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
              <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                <ResponsiveImg
                  src={room.image}
                  alt={room.alt}
                  loading="lazy"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover"
                />
                <p
                  className={
                    light
                      ? "mt-3 text-xs leading-relaxed text-black/55"
                      : "mt-3 text-xs leading-relaxed text-white/55"
                  }
                >
                  {room.caption}
                </p>
              </div>
              <div className={index % 2 === 1 ? "lg:order-1" : ""}>
                <p
                  className={
                    light
                      ? "text-[10px] font-medium uppercase tracking-[0.28em] text-black/60"
                      : "text-[10px] font-medium uppercase tracking-[0.28em] text-white/60"
                  }
                >
                  {room.eyebrow}
                </p>
                <h2 className="mt-5 font-display text-3xl font-light uppercase tracking-[0.04em] sm:text-4xl">
                  {room.title}
                </h2>
                <p
                  className={
                    light
                      ? "mt-6 text-sm leading-relaxed text-black/75"
                      : "mt-6 text-sm leading-relaxed text-white/75"
                  }
                >
                  {room.body}
                </p>
                <ul className="mt-8 space-y-3">
                  {room.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className={
                        light
                          ? "flex gap-3 text-sm text-black/80"
                          : "flex gap-3 text-sm text-white/80"
                      }
                    >
                      <span
                        className={
                          light
                            ? "mt-2 h-px w-4 flex-none bg-black/40"
                            : "mt-2 h-px w-4 flex-none bg-white/40"
                        }
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );
      })}

      <section className="border-t border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/60">
            Materials and sanitation
          </p>
          <h2 className="mt-5 max-w-3xl font-display text-3xl font-light uppercase tracking-[0.04em] sm:text-4xl">
            Surfaces specified for clinic cleaning, not a showroom kitchen
          </h2>
          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            <div>
              <h3 className="font-display text-xl font-light uppercase tracking-[0.06em]">
                Counters and splash
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/75">
                Solid surface, quartz, and compact laminate are the usual clinic tops. Cove
                backsplashes close the joint that otherwise holds hair, water, and disinfectant.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-light uppercase tracking-[0.06em]">
                Cores and edges
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/75">
                Wet rooms can use phenolic, marine-grade, or other moisture-resistant cores with PVC
                or matching edgeband. Dry storage can stay closer to standard architectural
                casework.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-light uppercase tracking-[0.06em]">
                Hardware and security
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/75">
                Soft-close commercial hardware is standard on clinic packages. Pharmacy drawers and
                uppers can be lockable. Kick plates protect reception and corridor faces from claws
                and carts.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[oklch(0.98_0_0)] py-20 text-[oklch(0.15_0_0)]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-black/60">
            Process
          </p>
          <h2 className="mt-5 font-display text-3xl font-light uppercase tracking-[0.04em] sm:text-4xl">
            From architectural review to install
          </h2>
          <ol className="mt-12 grid gap-6 lg:grid-cols-3">
            {processSteps.map((step) => (
              <li key={step.n} className="border border-black/15 p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-black/50">
                  {step.n}
                </p>
                <h3 className="mt-4 font-display text-2xl font-light uppercase tracking-[0.04em]">
                  {step.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-black/75">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-3xl text-sm leading-relaxed text-black/70">
            Typical cabinetry commissions take {LEAD_TIME_LABEL}. Clinic packages are confirmed
            after shop drawings. Cabinetry carries a {WARRANTY_LABEL}. Hardware and finish
            manufacturer warranties are passed along in the project agreement.
          </p>
        </div>
      </section>

      <section className="border-t border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/60">
            Where we work
          </p>
          <h2 className="mt-5 max-w-3xl font-display text-3xl font-light uppercase tracking-[0.04em] sm:text-4xl">
            Commercial millwork from Halifax across Atlantic Canada and Canada
          </h2>
          <div className="mt-8 max-w-3xl space-y-5 text-sm leading-relaxed text-white/75">
            <p>
              Fabrication is in house in Halifax. Built in Canada. We install veterinary clinic
              millwork across Atlantic Canada, including Nova Scotia, New Brunswick, Prince Edward
              Island, and Newfoundland and Labrador, and coast to coast. Select projects also run in
              Toronto and Los Angeles.
            </p>
            <p>
              Halifax project context is on the{" "}
              <Link to="/custom-cabinetry-halifax" className="underline">
                Halifax cabinet maker page
              </Link>
              . Other cities are listed on{" "}
              <Link to="/locations" className="underline">
                service areas
              </Link>
              . The studio story is on{" "}
              <Link to="/about" className="underline">
                About Hempston Home
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-white/60">
            Millwork references
          </p>
          <h2 className="mt-5 font-display text-3xl font-light uppercase tracking-[0.04em] sm:text-4xl">
            Existing Hempston millwork, not clinic photography
          </h2>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/75">
            Room photos on this page show published Hempston cabinetry and architectural millwork.
            They are stand-ins until veterinary clinic project photography is available. Captions
            name the original rooms so the images are not read as completed animal hospitals.
          </p>
          <figure className="mt-14 max-w-3xl bg-neutral-100">
            <ResponsiveImg
              src={shopImg}
              alt="White oak cabinet door and casework detail"
              width={1440}
              height={1920}
              loading="lazy"
              sizes="(min-width: 640px) 36rem, 100vw"
              className="aspect-[4/3] w-full object-cover"
            />
            <figcaption className="bg-[oklch(0.14_0_0)] py-3 text-xs leading-relaxed text-white/70">
              White oak casework detail from the Hempston shop. Shown as a fabrication reference,
              not a veterinary clinic install.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[oklch(0.98_0_0)] py-20 text-[oklch(0.15_0_0)]">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className="font-display text-3xl font-light uppercase tracking-[0.06em]">
            Veterinary clinic millwork questions
          </h2>
          <VisibleFaq
            items={faqs}
            className="mt-8"
            questionClassName="font-display text-lg font-light"
            answerClassName="mt-3 text-sm leading-relaxed text-black/70"
            linkPhrase={{
              phrase: "How we work",
              href: "/work-with-us",
              onlyWhen: "How we work",
            }}
          />
        </div>
      </section>

      <section className="border-t border-white/10 py-20">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <h2 className="font-display text-3xl font-light uppercase tracking-[0.06em]">
            Talk with Hempston Home about clinic millwork
          </h2>
          <p className="mt-6 text-sm leading-relaxed text-white/75">
            Book a free consultation on the{" "}
            <Link to="/contact" className="underline">
              contact page
            </Link>
            , call{" "}
            <a href={PHONE_TEL} className="underline">
              {PHONE_DISPLAY}
            </a>
            , or email{" "}
            <a href={`mailto:${EMAIL}`} className="underline">
              {EMAIL}
            </a>
            . We reply within one business day.
          </p>
          <Link
            to="/contact"
            className="mt-10 inline-flex items-center justify-center border border-white bg-white px-8 py-4 text-[11px] font-medium uppercase tracking-[0.28em] text-[oklch(0.14_0_0)] transition-colors hover:bg-transparent hover:text-white"
          >
            Request a Consultation
          </Link>
        </div>
      </section>

      <StickyConsultationCTA />
      <SiteFooter />
    </div>
  );
}
