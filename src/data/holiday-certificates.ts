import { EMAIL, PHONE_DISPLAY } from "../lib/site.ts";

/**
 * Holiday certificate draft. Edit this file for headline, price, prize, and
 * charity changes. A 2026 price lock or a built-ins option can be turned on
 * here without rewriting the page.
 */

export const HOLIDAY_PATH = "/holiday-certificates";
export const HOLIDAY_RULES_PATH = "/holiday-certificates/rules";
export const HOLIDAY_BUY_API = "/api/holiday-certificates/buy";
export const HOLIDAY_ENTRY_API = "/api/holiday-certificates/entry";
export const HOLIDAY_RATE_NAMESPACE = "hempston-holiday";

/** Gold is for this promo only. Do not add it to the global theme. */
export const HOLIDAY_GOLD = "#CDAA6D";

/** December 24, 2026 at 11:59:59 p.m. Atlantic Standard Time. */
export const SALE_ENDS_AT = "2026-12-24T23:59:59-04:00";
export const SALE_ENDS_LABEL = "December 24, 2026 at 11:59 PM AT";

export const SEO_TITLE = "Holiday Kitchen Certificates | Hempston Home, Halifax";
export const SEO_DESCRIPTION =
  "Give the gift of a new kitchen. Hempston Home Holiday Kitchen Certificates give you more towards a custom kitchen. On sale until December 24, 2026.";

export const HOLIDAY_HERO = {
  eyebrow: "HOLIDAY KITCHEN CERTIFICATES",
  h1: "Give the gift of a new kitchen",
  sub: "Pay today and get more towards your custom Hempston kitchen. On sale until December 24, 2026.",
  primaryCta: "Request a certificate",
  secondaryCta: "Enter the prize draw for free",
  imageAlt:
    "House on Peter Lowe: painted kitchen with a dark stained island, brick backsplash, and wood ceiling beams",
} as const;

/** Set when a 2026 price lock is approved. Null hides the line. */
export const PRICE_LOCK_LABEL: string | null = null;
/** Set when a built-ins option is approved. Null hides the line. */
export const BUILT_INS_NOTE: string | null = null;

export const CERTIFICATE_INTRO =
  "Choose the certificate that suits you. Each one gives you more towards your new Hempston kitchen than you pay today. Give it to someone you love, or keep it for your own kitchen.";

export const CERTIFICATE_FINE_PRINT =
  "The amount you paid never expires. The bonus value applies to a kitchen booked by March 31, 2027. One certificate per project, applied towards the final contract price. Certificates are transferable.";

export const LIMITS = {
  name: 100,
  email: 255,
  phone: 30,
  street: 120,
  city: 80,
  province: 40,
  postal: 10,
  description: 1500,
  descriptionMin: 20,
  giftMessage: 200,
  phoneMinDigits: 7,
  phoneMaxDigits: 15,
  quantityMin: 1,
  quantityMax: 5,
} as const;

export const HOLIDAY_FILE_EXTENSIONS = [
  "avif",
  "bmp",
  "doc",
  "docx",
  "gif",
  "heic",
  "heif",
  "jpe",
  "jpeg",
  "jpg",
  "pdf",
  "png",
  "tif",
  "tiff",
  "webp",
] as const;

export const HOLIDAY_MAX_FILES = 5;
export const HOLIDAY_MAX_FILE_BYTES = 10 * 1024 * 1024;
export const HOLIDAY_MAX_TOTAL_BYTES = 20 * 1024 * 1024;

export const HOLIDAY_FILE_ACCEPT = [
  ".avif",
  ".bmp",
  ".gif",
  ".heic",
  ".heif",
  ".jpg",
  ".jpeg",
  ".png",
  ".tif",
  ".tiff",
  ".webp",
  ".pdf",
  ".doc",
  ".docx",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/avif",
  "image/bmp",
  "image/tiff",
  "image/heic",
  "image/heif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
].join(",");

export const HOLIDAY_TIER_IDS = ["gift", "upgrade", "holiday", "priority"] as const;
export type HolidayTierId = (typeof HOLIDAY_TIER_IDS)[number];

export type HolidayTier = {
  id: HolidayTierId;
  name: string;
  price: number;
  credit: number;
  /** What you get towards the kitchen. */
  towards: string;
  includes: string;
  includesDraw: boolean;
};

export const HOLIDAY_TIERS: readonly HolidayTier[] = [
  {
    id: "gift",
    name: "Gift Certificate",
    price: 500,
    credit: 750,
    towards: "$750 towards your new Hempston kitchen",
    includes: "A layout consultation for your kitchen",
    includesDraw: false,
  },
  {
    id: "upgrade",
    name: "Upgrade Certificate",
    price: 500,
    credit: 750,
    towards: "$750 towards your new Hempston kitchen",
    includes:
      "A free in-house upgrade (pull-out spice rack, floating shelves or a wine rack) and a layout consultation for your kitchen",
    includesDraw: false,
  },
  {
    id: "holiday",
    name: "Holiday Certificate",
    price: 1500,
    credit: 2250,
    towards: "$2,250 towards your new Hempston kitchen",
    includes:
      "One in-house upgrade, a full kitchen design service, and automatic entry into the prize draw",
    includesDraw: true,
  },
  {
    id: "priority",
    name: "Priority Certificate",
    price: 5000,
    credit: 7000,
    towards: "$7,000 towards your new Hempston kitchen",
    includes:
      "Two in-house upgrades, a full kitchen design service with extra revision rounds, first pick of spring install dates, and automatic entry into the prize draw. Counts toward your deposit.",
    includesDraw: true,
  },
];

/** Prize amounts are pending Chris. Change them here. */
export const HOLIDAY_PRIZES = [
  {
    id: "grand",
    place: "Grand prize",
    amount: 25000,
    label: "$25,000 towards a full custom Hempston kitchen",
  },
  {
    id: "second",
    place: "Second prize",
    amount: 10000,
    label: "$10,000 towards a custom Hempston kitchen island",
  },
  {
    id: "third",
    place: "Third prize",
    amount: 5000,
    label: "$5,000 towards a new Hempston kitchen (it can be combined with a certificate)",
  },
] as const;

export const DRAW_INTRO = "Three winners will be drawn in early January 2027.";

export const EXTRAS = [
  {
    title: "A layout consultation for your kitchen",
    body: "We look at your space and how you use it, and suggest a better layout.",
  },
  {
    title: "In-house upgrade",
    body: "A pull-out spice rack, floating shelves or a wine rack, built in our own Halifax shop.",
  },
  {
    title: "Full kitchen design service",
    body: "A measured layout and design drawings of your new kitchen. The Priority Certificate adds extra revision rounds.",
  },
  {
    title: "First pick of spring install dates",
    body: "Priority holders choose their install window before the general schedule opens.",
  },
] as const;

export const HOW_IT_WORKS = [
  {
    title: "Choose your certificate.",
    body: "Gift, Upgrade, Holiday or Priority.",
  },
  {
    title: "Send your request.",
    body: "Fill in the short form below. We will confirm your order and send payment details.",
  },
  {
    title: "Give it or keep it.",
    body: "We will send your certificate by email. It is transferable, so it makes a great gift.",
  },
  {
    title: "Book your kitchen.",
    body: "The bonus value applies to a kitchen booked by March 31, 2027. The amount you paid never expires.",
  },
] as const;

export const WHY_HEMPSTON =
  "Hempston Home designs and builds 100% custom kitchen cabinets and millwork in Halifax, Nova Scotia. Everything is made to fit your space and the way you live. Book a free consultation any time.";

export const HOLIDAY_FAQ = [
  {
    q: "Can I give a certificate as a gift?",
    a: "Yes. Certificates are transferable. Tell us the recipient's name when you order, or hand it to them yourself.",
  },
  {
    q: "Does the amount I paid expire?",
    a: "No. The amount you paid never expires. The bonus value applies to a kitchen booked by March 31, 2027.",
  },
  {
    q: 'What does "towards" mean?',
    a: "The certificate amount is applied towards the final contract price of your Hempston kitchen.",
  },
  {
    q: "Can I use more than one certificate?",
    a: "One certificate per project. You can give certificates to different people for different projects.",
  },
  {
    q: "Can I use a certificate and win a prize too?",
    a: "Yes. The third prize can be combined with a certificate.",
  },
  {
    q: "Do I have to buy a certificate to enter the prize draw?",
    a: "No. No purchase is necessary. You can enter for free with an upload of your plans, design package, sketch or photos, or with a short written description of your kitchen project. Buying a $1,500 or $5,000 certificate enters you automatically. There is one entry per person either way.",
  },
  {
    q: "Who can enter the prize draw?",
    a: "Nova Scotia homeowners aged 19 and over.",
  },
  {
    q: "When are the winners drawn?",
    a: "In early January 2027. Winners are contacted directly.",
  },
  {
    q: "How do I pay?",
    a: "Send your request and we will confirm your order and payment details by email or phone. [Payment method TBD]",
  },
  {
    q: "Does the Priority Certificate count toward my deposit?",
    a: "Yes.",
  },
  {
    q: "What is a layout consultation for your kitchen?",
    a: "We look at your space and how you use it, and suggest a better layout.",
  },
  {
    q: "Where do you install?",
    a: "Hempston Home is based in Halifax, Nova Scotia. Ask us about your location.",
  },
  {
    q: "Who do I contact?",
    a: `${PHONE_DISPLAY} or ${EMAIL}.`,
  },
] as const;

/** Shown in place of any charity name, including a named food bank. No logo. */
export const CHARITY_NAME = "[CHARITY TBC]";
export const CHARITY_HOLD = "[CHARITY TBC: hold this section until the charity approves]";
export const CHARITY_PERCENT = 5;
/** Dollars from the amount paid. Keyed by certificate price. */
export const CHARITY_BY_PRICE: Record<number, number> = {
  500: 25,
  1500: 75,
  5000: 250,
};

export const CHARITY_BODY = `5% of every certificate goes to ${CHARITY_NAME}. That is $25 from each $500 certificate, $75 from each $1,500 certificate and $250 from each $5,000 certificate.`;

export const META_DISCLAIMER =
  "This contest is in no way sponsored, endorsed or administered by, or associated with, Instagram or Facebook (Meta).";

export const DRAW_ELIGIBILITY =
  "One entry per person, whether you buy or enter free. Open to Nova Scotia homeowners aged 19 and over. Entries close December 24, 2026 at 11:59 PM AT.";

export const RULES_SUMMARY = [
  "Holiday Kitchen Certificates: on sale until December 24, 2026. The amount you paid never expires. The bonus value applies to a kitchen booked by March 31, 2027. One per project, applied towards the final contract price, transferable.",
  "Prize draw: no purchase necessary. Open to Nova Scotia homeowners aged 19 and over. One entry per person. Skill-testing question required. Entries close December 24, 2026 at 11:59 PM AT. Draws in early January 2027. Prizes have no cash value, and winners agree to project photos. Full rules at hempstonhome.com/holiday-certificates/rules [URL TBC].",
  META_DISCLAIMER,
] as const;

export const BUY_TERMS =
  "The amount you paid never expires. The bonus value applies to a kitchen booked by March 31, 2027. One per project, applied towards the final contract price, transferable.";

export const ENTRY_TERMS =
  "No purchase necessary. One entry per person. Entries close December 24, 2026 at 11:59 PM AT.";

export const BUY_CONFIRMATION =
  "Thank you. We have your request and will email you within one business day to confirm your order and payment details.";

export const ENTRY_CONFIRMATION =
  "You are entered. Good luck! Winners will be drawn in early January 2027.";

export const SKILL_TESTING_NOTE =
  "A mathematical skill-testing question is asked of selected winners after the draw, not on this form. Sample, final question set by Hempston: (15 x 4) + 20 - 8 = ?";

export const ENTRY_NEEDS_DETAIL =
  "Add at least one allowed file, or a short description of your kitchen project (at least 20 characters). A free entry does not need both.";

export const SALE_CLOSED_MESSAGE = `Entries and certificate requests closed on ${SALE_ENDS_LABEL}. Email ${EMAIL} or call ${PHONE_DISPLAY} if you need help.`;

export const FILES_NOT_ACCEPTED = "This request does not accept file uploads.";

export const NS_ADDRESS_MESSAGE = "The prize draw is open to Nova Scotia addresses only.";

export function formatDollars(amount: number) {
  return `$${amount.toLocaleString("en-CA")}`;
}

export function tierById(id: string): HolidayTier | undefined {
  return HOLIDAY_TIERS.find((tier) => tier.id === id);
}

export function charityDollars(price: number) {
  return CHARITY_BY_PRICE[price] ?? 0;
}

export function saleIsOpen(now: number) {
  return now <= Date.parse(SALE_ENDS_AT);
}

export function isNovaScotia(province: string) {
  const value = province.trim().toLowerCase().replace(/\./g, "").replace(/\s+/g, " ");
  return value === "ns" || value === "nova scotia";
}

/** Nova Scotia postal codes start with B. Spaces are ignored. */
export function isNovaScotiaPostal(postal: string) {
  const compact = postal.replace(/\s+/g, "").toUpperCase();
  return /^B\d[A-Z]\d[A-Z]\d$/.test(compact);
}
