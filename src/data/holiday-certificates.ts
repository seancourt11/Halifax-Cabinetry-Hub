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

/** Brass hairline for this promo only. Do not add it to the global theme. */
export const HOLIDAY_GOLD = "#A8864A";

/** Certificate requests stay open until 11:59:59 p.m. Atlantic on December 24, 2026. */
export const SALE_ENDS_AT = "2026-12-24T23:59:59-04:00";
export const SALE_ENDS_LABEL = "December 24, 2026 at 11:59 PM AT";

/** Free entries and automatic certificate entries close at noon Atlantic. */
export const ENTRY_CLOSES_AT = "2026-12-24T12:00:00-04:00";
export const ENTRY_CLOSES_LABEL = "December 24, 2026 at 12:00 PM (noon) AT";

/** Same bonus on every Gift Certificate. Credits are derived from this. */
export const BONUS_PERCENT = 30;
export const BONUS_LINE = `Get ${BONUS_PERCENT}% more`;

export const HOLIDAY_PAGE_NAME = "Holiday Gift Certificates";
export const SEO_TITLE = `${HOLIDAY_PAGE_NAME} | Hempston Home`;
export const RULES_PAGE_TITLE = "Holiday Gift Certificates: Prize Draw Rules | Hempston Home";
export const SEO_DESCRIPTION =
  "Enter for a chance to win up to $25,000 towards your new kitchen. Gift certificates from $500. On sale until December 24, 2026.";

export const HOLIDAY_HERO = {
  eyebrow: "HOLIDAY GIFT CERTIFICATES",
  h1: "Give the gift of a new kitchen",
  h1Lead: "Give the gift of",
  h1Italic: "a new kitchen",
  chance: "Enter for a chance to win up to $25,000 towards your new kitchen.",
  drawn: "Winners drawn Christmas Eve.",
  sale: "Gift certificates from $500. On sale until December 24, 2026.",
  primaryCta: "Request yours",
  secondaryCta: "Enter the prize draw for free",
  finePrint: "No purchase necessary. See full rules at hempstonhome.com/holiday-certificates.",
  imageAlt:
    "Black gift box with an ivory satin bow, a glass ornament, and a pine sprig on a kitchen counter",
} as const;

export const HERO_IMAGE_WIDTHS = [640, 960, 1280, 1728] as const;
export const HERO_IMAGE_WIDTH = 1728;
export const HERO_IMAGE_HEIGHT = 2304;
export const HERO_IMAGE_SIZES = "(min-width: 1024px) 48vw, 100vw";

function heroFile(width: number, ext: "avif" | "webp" | "jpg") {
  return `/images/holiday/hempston-holiday-gift-box-${width}.${ext}`;
}

export function heroImageSrcSet(ext: "avif" | "webp" | "jpg") {
  return HERO_IMAGE_WIDTHS.map((width) => `${heroFile(width, ext)} ${width}w`).join(", ");
}

export const HERO_IMAGE_JPG = heroFile(1280, "jpg");

/** Set when a 2026 price lock is approved. Null hides the line. */
export const PRICE_LOCK_LABEL: string | null = null;
/** Set when a built-ins option is approved. Null hides the line. */
export const BUILT_INS_NOTE: string | null = null;

export const CERTIFICATE_INTRO = "Give it to someone you love, or keep it for your own kitchen.";

export const HST_NOTE = "HST applies to the project when your credit is used.";

export const CERTIFICATE_TERMS =
  "The amount you paid never expires. The bonus value applies to a kitchen booked by March 31, 2027. One certificate per project, applied towards the final contract price, and transferable.";

export const CERTIFICATE_FINE_PRINT = `${CERTIFICATE_TERMS} ${HST_NOTE}`;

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

export const HOLIDAY_TIER_IDS = ["500", "1500", "5000"] as const;
export type HolidayTierId = (typeof HOLIDAY_TIER_IDS)[number];

export type HolidayTier = {
  id: HolidayTierId;
  name: string;
  price: number;
  credit: number;
  /** What you get towards the kitchen. */
  towards: string;
  /** Locked pay-and-get line shown on the card and the request form. */
  offer: string;
  includesDraw: boolean;
};

export const DRAW_ENTRY_LINE = "Automatic entry into the prize draw";

/** Credit is the price plus BONUS_PERCENT. Integer math, so 30% of $500 is $150. */
export function certificateCredit(price: number) {
  return Math.round((price * (100 + BONUS_PERCENT)) / 100);
}

function giftCertificateName(price: number) {
  return `${formatDollars(price)} Gift Certificate`;
}

function towardsLine(price: number) {
  return `${formatDollars(certificateCredit(price))} towards your new Hempston kitchen`;
}

/** Card line locked to Sean's December 5 copy. */
export function tierOffer(price: number, includesDraw: boolean) {
  const line = `Pay ${formatDollars(price)}, get ${formatDollars(certificateCredit(price))}`;
  return includesDraw ? `${line}, with entry to our prize draw` : line;
}

export const HOLIDAY_TIERS: readonly HolidayTier[] = [
  {
    id: "500",
    name: giftCertificateName(500),
    price: 500,
    credit: certificateCredit(500),
    towards: towardsLine(500),
    offer: tierOffer(500, false),
    includesDraw: false,
  },
  {
    id: "1500",
    name: giftCertificateName(1500),
    price: 1500,
    credit: certificateCredit(1500),
    towards: towardsLine(1500),
    offer: tierOffer(1500, true),
    includesDraw: true,
  },
  {
    id: "5000",
    name: giftCertificateName(5000),
    price: 5000,
    credit: certificateCredit(5000),
    towards: towardsLine(5000),
    offer: tierOffer(5000, true),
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
    detail: "towards a full custom Hempston kitchen",
  },
  {
    id: "second",
    place: "Second prize",
    amount: 10000,
    label: "$10,000 towards a custom Hempston kitchen island",
    detail: "towards a custom Hempston kitchen island",
  },
  {
    id: "third",
    place: "Third prize",
    amount: 5000,
    label: "$5,000 towards a new Hempston kitchen",
    detail: "towards a new Hempston kitchen",
  },
] as const;

export const DRAW_EYEBROW = "Prize draw · Three winners";
export const DRAW_SUBLINE = "Winners drawn Christmas Eve, December 24";
export const DRAW_INTRO = "Three winners will be drawn on Christmas Eve, December 24, 2026.";

export const DRAW_AUTO_LINE = "Certificates of $1,500 or more are automatically entered to win.";
export const DRAW_PLAN_LINE = "Send us your design proposal or floor plan for a chance to win.";
export const DRAW_PLAN_DELIVERY = `Plans by email to ${EMAIL} or upload here, free with no obligation to buy or to book.`;
export const DRAW_BOUGHT_BY =
  "Only certificates bought by 12:00 PM (noon) AT on December 24, 2026 are entered.";
export const DRAW_BONUS_BEFORE =
  "Bonus entry (Instagram only): share our holiday Story to your own Instagram Story from a public account and tag ";
export const DRAW_BONUS_NAME = "Hempston Home";
export const DRAW_BONUS_AFTER =
  " for one bonus entry. One bonus entry per person, so two entries in total at most.";
export const DRAW_BASE_LIMIT = `One base entry per person, whether you buy or enter free, plus the one bonus entry above. Open to Nova Scotia homeowners aged 19 and over. Entries close ${ENTRY_CLOSES_LABEL}.`;
export const DRAW_FINE_PRINT = `No purchase necessary. One entry per person, plus one Instagram Story bonus entry (two at most). Open to Nova Scotia homeowners aged 19 and over. Skill-testing question required. Entries close ${ENTRY_CLOSES_LABEL}. ${DRAW_BOUGHT_BY} Prizes have no cash value, and winners agree to project photos.`;

/** Plan uploads. Server checks these again. The browser list is only a hint. */
export const PLAN_MAX_FILES = 3;
export const PLAN_MAX_BYTES = 15 * 1024 * 1024;
export const PLAN_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "heic", "heif", "dwg"] as const;
export const PLAN_ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic,.heif,.dwg";

export const GIFT_USES = [
  "A full custom kitchen",
  "A kitchen island",
  "A custom vanity",
  "A layout consultation",
  "Built-ins such as closets, pantries, mudroom benches, wine racks and floating shelves",
] as const;

export const HOW_IT_WORKS = [
  {
    title: "Choose your certificate.",
    body: "$500 Gift Certificate, $1,500 Gift Certificate, or $5,000 Gift Certificate.",
  },
  {
    title: "Send your request.",
    body: "Fill in the short form below. We will confirm your order and send payment details.",
  },
  {
    title: "Give it or keep it.",
    body: "You'll receive a certificate with its own number. It is transferable, so it makes a great gift.",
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
    a: `No. No purchase is necessary. You can enter for free with an upload of your plans, design package, sketch or photos, or with a short written description of your kitchen project. Buying a $1,500 Gift Certificate or a $5,000 Gift Certificate enters you automatically. ${DRAW_BOUGHT_BY} One base entry per person, whether you buy or enter free, plus one Instagram Story bonus entry (two at most). Entries close ${ENTRY_CLOSES_LABEL}.`,
  },
  {
    q: "Who can enter the prize draw?",
    a: "Nova Scotia homeowners aged 19 and over.",
  },
  {
    q: "How do I get a bonus entry?",
    a: "Share our holiday Story to your own Instagram Story from a public account and tag Hempston Home. You get one bonus entry, one per person, for two entries in total at most. The bonus is on Instagram Stories only.",
  },
  {
    q: "When are the winners drawn?",
    a: `Entries close ${ENTRY_CLOSES_LABEL}. Three winners will be drawn on Christmas Eve, December 24, 2026. Winners are contacted directly.`,
  },
  {
    q: "How do I pay?",
    a: "Send your request and we will confirm your order and payment details by email or phone.",
  },
  {
    q: "Does the $5,000 Gift Certificate count toward my deposit?",
    a: "Yes.",
  },
  {
    q: "What is a layout consultation?",
    a: "We look at your space and how you use it, and suggest a better layout. It is one of the things a Gift Certificate can go towards.",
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

/**
 * Feed Nova Scotia credit. No logo. One-line switch: set this to true to show the line.
 */
export const FEED_NS_CREDIT_ENABLED = false;
export const FEED_NS_LINE =
  "5% of every gift certificate goes to Feed Nova Scotia. We'll write the cheque, and you're welcome to drop it off yourself or we'll deliver it for you.";

export function charityCopy(enabled = FEED_NS_CREDIT_ENABLED) {
  return enabled ? FEED_NS_LINE : "";
}

export const CHARITY_BODY = charityCopy();
export const CHARITY_PERCENT = 5;

export function charityDollars(price: number) {
  return Math.round((price * CHARITY_PERCENT) / 100);
}

export const META_DISCLAIMER =
  "This contest is in no way sponsored, endorsed or administered by, or associated with, Instagram or Facebook (Meta).";

export const RULES_SUMMARY = [
  `On sale until December 24, 2026. ${CERTIFICATE_TERMS}`,
  `${DRAW_FINE_PRINT} Full rules at hempstonhome.com/holiday-certificates/rules.`,
  META_DISCLAIMER,
] as const;

export const PAYMENT_CARD_NOTE =
  "Card payment opens on the payment host. We do not collect card numbers on this site. The buttons stay closed until the GoDaddy links are supplied.";
export const PAYMENT_CARD_CLOSED = "Pay by card stays closed until the GoDaddy links are set.";
export const PAYMENT_ETRANSFER =
  "After we confirm your order, we will email the e-Transfer address. Include your name and the certificate you are buying.";
export const PAYMENT_CHEQUE =
  "After we confirm your order, we will email the payee name. Include your name and the certificate you are buying.";

export const CERTIFICATE_NUMBER_NOTE = "Each certificate gets a unique certificate number.";

/** Payment hosts allowed to open a Pay by card link. Empty until a provider is chosen. */
export const CARD_CHECKOUT_HOSTS: readonly string[] = [];

/** GoDaddy hosted payment links, one per tier. Null keeps Pay by card disabled. */
export const CARD_CHECKOUT_URLS: Record<HolidayTierId, string | null> = {
  "500": null,
  "1500": null,
  "5000": null,
};

export const BUY_TERMS = `${CERTIFICATE_TERMS} ${CERTIFICATE_NUMBER_NOTE}`;

export const ENTRY_TERMS = `No purchase necessary. One entry per person, plus one Instagram Story bonus entry (two at most). Entries close ${ENTRY_CLOSES_LABEL}.`;

export const BUY_CONFIRMATION =
  "Thank you. We have your request and will email you within one business day to confirm your order and payment details.";

export const ENTRY_CONFIRMATION =
  "You are entered. Good luck! Winners will be drawn on Christmas Eve, December 24, 2026.";

export const SKILL_TESTING_NOTE =
  "A mathematical skill-testing question is asked of selected winners after the draw, not on this form. Sample, final question set by Hempston: (15 x 4) + 20 - 8 = ?";

export const ENTRY_NEEDS_DETAIL =
  "Add at least one allowed file, or a short description of your kitchen project (at least 20 characters). A free entry does not need both.";

export const SALE_CLOSED_MESSAGE = `Certificate requests closed at the end of December 24, 2026. Email ${EMAIL} or call ${PHONE_DISPLAY} if you need help.`;

export const ENTRY_CLOSED_MESSAGE = `Free entries closed at 12:00 PM (noon) AT on December 24, 2026. Email ${EMAIL} or call ${PHONE_DISPLAY} if you need help.`;

export function formatDollars(amount: number) {
  return `$${amount.toLocaleString("en-CA")}`;
}

export const FILES_NOT_ACCEPTED = "This request does not accept file uploads.";

export const NS_ADDRESS_MESSAGE = "The prize draw is open to Nova Scotia addresses only.";

export function tierById(id: string): HolidayTier | undefined {
  return HOLIDAY_TIERS.find((tier) => tier.id === id);
}

export function saleIsOpen(now: number) {
  return now <= Date.parse(SALE_ENDS_AT);
}

/** Noon on December 24 is still in time. A later timestamp is closed. */
export function entriesAreOpen(now: number) {
  return now <= Date.parse(ENTRY_CLOSES_AT);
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
