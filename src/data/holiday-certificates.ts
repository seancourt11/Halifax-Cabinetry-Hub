import { EMAIL, PHONE_DISPLAY } from "../lib/site.ts";

/**
 * Single source for the holiday certificate offer.
 * Prices, credits, and perks are placeholders until the final offer is approved.
 * Do not duplicate these numbers in components or email copy.
 */

export const HOLIDAY_PATH = "/holiday-certificates";
export const HOLIDAY_RULES_PATH = "/holiday-certificates/rules";
export const HOLIDAY_BUY_API = "/api/holiday-certificates/buy";
export const HOLIDAY_ENTRY_API = "/api/holiday-certificates/entry";

/** Separate from the consultation bucket, with the same 3/day and 5/week caps. */
export const HOLIDAY_RATE_NAMESPACE = "hempston-holiday";

/**
 * December 24, 2026 at 11:59:59 p.m. Atlantic Standard Time (Halifax, no DST in December).
 */
export const SALE_ENDS_AT = "2026-12-24T23:59:59-04:00";
export const SALE_ENDS_LABEL = "December 24, 2026, 11:59 p.m. Halifax time (Atlantic)";

export const CHARITY_PERCENT = 5;
export const CHARITY_NAME_PLACEHOLDER = "[charity TBC]";
export const CHARITY_NOTE = `Placeholder: ${CHARITY_PERCENT}% of every certificate goes to ${CHARITY_NAME_PLACEHOLDER}.`;

export const LIMITS = {
  name: 100,
  email: 255,
  phone: 30,
  address: 400,
  addressMin: 8,
  description: 1500,
  descriptionMin: 20,
  phoneMinDigits: 7,
  phoneMaxDigits: 15,
} as const;

/** Consultation allowlist, without SVG. Must stay in sync with contact-attachments.ts. */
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

export const HOLIDAY_TIER_IDS = [
  "kitchen-750",
  "kitchen-upgrade-500",
  "kitchen-2250",
  "kitchen-7000",
] as const;

export type HolidayTierId = (typeof HOLIDAY_TIER_IDS)[number];

export type HolidayTier = {
  id: HolidayTierId;
  price: number;
  credit: number;
  creditLabel: string;
  perks: readonly string[];
  includesDraw: boolean;
};

export const HOLIDAY_TIERS: readonly HolidayTier[] = [
  {
    id: "kitchen-750",
    price: 500,
    credit: 750,
    creditLabel: "$750 towards a new kitchen",
    perks: ["Layout review"],
    includesDraw: false,
  },
  {
    id: "kitchen-upgrade-500",
    price: 500,
    credit: 500,
    creditLabel: "$500 towards the kitchen",
    perks: ["One free in-house upgrade", "Layout review"],
    includesDraw: false,
  },
  {
    id: "kitchen-2250",
    price: 1500,
    credit: 2250,
    creditLabel: "$2,250 towards a new kitchen",
    perks: ["One in-house upgrade", "Full design service", "Automatic prize draw entry"],
    includesDraw: true,
  },
  {
    id: "kitchen-7000",
    price: 5000,
    credit: 7000,
    creditLabel: "$7,000 towards a new kitchen",
    perks: [
      "Two in-house upgrades",
      "Full design service",
      "First pick of spring install dates",
      "Prize draw entry",
    ],
    includesDraw: true,
  },
];

export const HOLIDAY_PRIZES = [
  { id: "kitchen-25000", amount: 25000, label: "$25,000 towards a full kitchen" },
  { id: "island-10000", amount: 10000, label: "$10,000 towards an island" },
  { id: "kitchen-5000", amount: 5000, label: "$5,000 towards a kitchen" },
] as const;

export const ENTRY_NEEDS_DETAIL =
  "Add at least one allowed file, or a short description of the kitchen (at least 20 characters). A free entry does not need both.";

export const SALE_CLOSED_MESSAGE = `Certificate requests closed on ${SALE_ENDS_LABEL}. Email ${EMAIL} or call ${PHONE_DISPLAY} if you need help.`;

export const FILES_NOT_ACCEPTED = "This request does not accept file uploads.";

export function formatDollars(amount: number) {
  return `$${amount.toLocaleString("en-CA")}`;
}

export function tierById(id: string): HolidayTier | undefined {
  return HOLIDAY_TIERS.find((tier) => tier.id === id);
}

export function saleIsOpen(now: number) {
  return now <= Date.parse(SALE_ENDS_AT);
}
