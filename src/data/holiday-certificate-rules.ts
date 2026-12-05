import { DRAW_BOUGHT_BY, ENTRY_CLOSES_LABEL, META_DISCLAIMER } from "./holiday-certificates.ts";

export type RuleBlock =
  | { type: "p" | "note"; text: string; instagramTag?: boolean }
  | { type: "list"; items: readonly string[] };

export type RuleSection = {
  id: string;
  heading: string;
  blocks: readonly RuleBlock[];
};

/**
 * Awaiting Sean's confirmation.
 * Suggested values stand in for the five open items so the page never shows square brackets.
 */
export const RULES_PENDING = {
  startDate: "December 8, 2026",
  contractDeadline: "June 30, 2027",
  drawDate: "December 24, 2026",
  nonWinnerDeletion: "90 days",
  winnersListAvailable: "January 31, 2027",
} as const;

export const RULES_TITLE = "Hempston Home Holiday Kitchen Prize Draw: official rules";

export const RULES_PREAMBLE = [
  "NO PURCHASE NECESSARY. A purchase will not improve your chances of winning.",
  META_DISCLAIMER,
] as const;

export const HOLIDAY_RULE_SECTIONS: readonly RuleSection[] = [
  {
    id: "sponsor",
    heading: "1. Sponsor",
    blocks: [
      {
        type: "p",
        text: 'The Hempston Home Holiday Kitchen Prize Draw (the "Contest") is sponsored by 4603181 Nova Scotia Limited, carrying on business as Hempston Home, 6359 Bayne St, Halifax, Nova Scotia B3K 2V6 (the "Sponsor").',
      },
    ],
  },
  {
    id: "period",
    heading: "2. Contest period",
    blocks: [
      {
        type: "p",
        text: `The Contest begins on ${RULES_PENDING.startDate} at 12:00 AM Atlantic Time (AT) and ends on ${ENTRY_CLOSES_LABEL} (the "Contest Period"). Entries received after the end of the Contest Period are not eligible. The Sponsor's server clock is the official time.`,
      },
    ],
  },
  {
    id: "eligibility",
    heading: "3. Eligibility",
    blocks: [
      {
        type: "p",
        text: "The Contest is open to individuals who, at the time of entry, are (a) residents of Nova Scotia, (b) homeowners (owners of a residence in Nova Scotia), and (c) at least 19 years old. Employees, owners, directors and officers of the Sponsor and of its affiliates (including Traction X), their immediate family members and people living in the same household, and anyone professionally connected with the Contest, are not eligible. The Contest is void where prohibited by law.",
      },
    ],
  },
  {
    id: "entry",
    heading: "4. How to enter",
    blocks: [
      {
        type: "p",
        text: "Each person receives one entry, plus one bonus entry for sharing the Sponsor's holiday Story (maximum two entries in total per person). There are three ways to enter: (a) with a purchase, (b) free, and (c) the bonus entry.",
      },
      {
        type: "note",
        text: `(a) With a purchase. Certificates of $1,500 or more are automatically entered: buy a $1,500 or $5,000 Gift Certificate from the Sponsor during the Contest Period and receive one automatic entry. The $500 Gift Certificates do not come with an entry. ${DRAW_BOUGHT_BY} A purchase is not required to enter and does not improve your chances.`,
      },
      {
        type: "note",
        text: "(b) Free entry, no purchase necessary. There are two free ways to enter. Sending us your plans or using the web form is free, there is no obligation to buy a Gift Certificate, and there is no obligation to book or contract any Hempston Home work.",
      },
      {
        type: "note",
        text: "(i) Send a design proposal or floor plan. Send the Sponsor your design proposal or floor plan for a kitchen or built-in project, together with your full name, email, phone number and Nova Scotia address and a confirmation that you are a Nova Scotia homeowner aged 19 or over who accepts these rules. Plans may be emailed to info@hempstonhome.com or uploaded on the hempstonhome.com holiday page at hempstonhome.com/holiday-certificates. Sending plans is free, with no obligation to buy a Gift Certificate or to book any work. The Sponsor does not judge or score designs or plans, and their quality or detail has no effect on the draw.",
      },
      {
        type: "note",
        text: "(ii) Use the web form. Go to hempstonhome.com/holiday-certificates and complete the free entry form with your full name, email, phone number and Nova Scotia address, confirm that you are a Nova Scotia homeowner aged 19 or over, accept these rules, and EITHER upload your house plans, kitchen design package, a sketch, or photos of your current kitchen, OR submit a short written description of your kitchen project (about 25 to 100 words). Either option is an equally valid entry.",
      },
      {
        type: "note",
        instagramTag: true,
        text: "(c) Bonus entry: share our Story (Instagram only). During the Contest Period, share the Sponsor's Hempston holiday Story to your own Instagram Story from a public Instagram account, and tag Hempston Home in it. Doing so is free and earns one (1) bonus entry. The bonus entry is in addition to your entry under (a) or (b). There is one bonus entry per person, so a person can have a maximum of two (2) entries in total. The Sponsor counts only the tags and shares it can see, and a Story that is private, deleted before the draw, or does not tag Hempston Home does not earn a bonus entry. The bonus entry is available through Instagram Stories only; it is not offered on Facebook.",
      },
      {
        type: "note",
        text: "One base entry per person, whether by purchase or by the free method, plus one bonus entry under (c) (two entries in total at most). Multiple base entries from the same person (identified by name, email or phone) will be reduced to one. Automated, bulk or third-party entries are void. The Sponsor may disqualify anyone who tampers with the entry process.",
      },
    ],
  },
  {
    id: "prizes",
    heading: "5. Prizes",
    blocks: [
      {
        type: "p",
        text: "Three (3) prizes in total. All amounts are in Canadian dollars. Prize amounts are applied towards the final contract price of a Hempston Home project and have no cash value.",
      },
      {
        type: "list",
        items: [
          "Grand prize (1): $25,000 towards a full custom Hempston kitchen. Approximate retail value: $25,000.",
          "Second prize (1): $10,000 towards a custom Hempston kitchen island. Approximate retail value: $10,000.",
          "Third prize (1): $5,000 towards a new Hempston kitchen. Approximate retail value: $5,000. The third prize may be combined with a Hempston Holiday Gift Certificate.",
        ],
      },
      { type: "p", text: "Total approximate retail value of all prizes: $40,000." },
      {
        type: "p",
        text: `Prize conditions: Prizes are credits applied towards a Hempston Home project contracted with the Sponsor, and are subject to a signed contract, site measure and the Sponsor's normal scope and schedule. Any amount above the prize credit is paid by the winner. Taxes, permits, countertops, appliances, plumbing, electrical and installation are the winner's responsibility unless the Sponsor states otherwise in writing. The prize credit must be used on a contract signed by ${RULES_PENDING.contractDeadline}. Prizes cannot be exchanged for cash or substituted by the winner. The Sponsor may substitute a prize of equal or greater value if a prize becomes unavailable. Prize credits may be transferred to another person only with the Sponsor's written consent.`,
      },
    ],
  },
  {
    id: "odds",
    heading: "6. Odds",
    blocks: [
      {
        type: "p",
        text: "The odds of winning depend on the number of eligible entries received by the end of the Contest Period.",
      },
    ],
  },
  {
    id: "selection",
    heading: "7. Winner selection",
    blocks: [
      {
        type: "p",
        text: `Three winners will be selected in a random draw from all eligible entries on ${RULES_PENDING.drawDate} after the Contest Period ends, at the Sponsor's office in Halifax, Nova Scotia. The first name drawn wins the grand prize, the second the second prize and the third the third prize. A person can win only one prize.`,
      },
    ],
  },
  {
    id: "skill",
    heading: "8. Notification and skill-testing question",
    blocks: [
      {
        type: "p",
        text: "Selected entrants will be contacted by email and phone within five (5) business days of the draw. To be declared a winner, a selected entrant must: (a) respond within seven (7) days of the first attempt to contact them; (b) correctly answer, unaided, a mathematical skill-testing question; and (c) sign and return the Sponsor's winner declaration and release confirming eligibility and compliance with these rules. If a selected entrant cannot be reached, does not respond in time, answers the question incorrectly, is ineligible or does not comply with these rules, the prize is forfeited and another eligible entry will be drawn.",
      },
      {
        type: "p",
        text: "Sample skill-testing question (final question set by the Sponsor): (15 x 4) + 20 - 8 = ?",
      },
    ],
  },
  {
    id: "general",
    heading: "9. General conditions",
    blocks: [
      {
        type: "p",
        text: "By entering, entrants accept these rules and the decisions of the Sponsor, which are final on all matters relating to the Contest. Winners agree that their name, city and project photos may be used by the Sponsor for promotion, including on its website and social media, without further compensation. The Sponsor may cancel, suspend or amend the Contest if it cannot be run as planned for reasons beyond its control, including technical failure, fraud or any cause that corrupts or affects its fairness or integrity, subject to any requirement of law. The Sponsor is not responsible for lost, late, incomplete or misdirected entries or for technical problems.",
      },
    ],
  },
  {
    id: "privacy",
    heading: "10. Privacy",
    blocks: [
      {
        type: "p",
        text: `Personal information collected through the Contest (name, email, phone, address and uploaded plans or photos) is used to run the Contest, to verify eligibility, to contact and announce winners, and, only if the entrant opts in, to send Hempston Home news and offers. It is stored securely and will not be sold. Uploads and entry details of entrants who did not win will be deleted ${RULES_PENDING.nonWinnerDeletion} after the draw unless the entrant asks for a project consultation. Entrants may withdraw consent or request access or deletion at info@hempstonhome.com. Marketing messages comply with Canada's Anti-Spam Legislation (CASL) and every message has an unsubscribe link.`,
      },
    ],
  },
  {
    id: "certificates",
    heading: "11. Hempston Holiday Gift Certificates (for reference, separate from the Contest)",
    blocks: [
      {
        type: "p",
        text: "Certificates are on sale until December 24, 2026, in three amounts: pay $500 and get $650 towards a Hempston project; pay $1,500 and get $1,950; pay $5,000 and get $6,500. The $1,500 and $5,000 certificates include entry to the prize draw; there are no other included extras. The amount you paid never expires. The bonus value applies to a Hempston kitchen or built-in project booked by March 31, 2027. One certificate per project, applied towards the final contract price. Certificates are transferable.",
      },
    ],
  },
  {
    id: "social",
    heading: "12. Social media disclaimer",
    blocks: [
      {
        type: "p",
        text: "This contest is in no way sponsored, endorsed or administered by, or associated with, Instagram or Facebook (Meta). You are providing your information to the Sponsor and not to Instagram or Facebook (Meta).",
      },
    ],
  },
  {
    id: "contact",
    heading: "13. Contact",
    blocks: [
      {
        type: "p",
        text: `Hempston Home, 6359 Bayne St, Halifax, Nova Scotia B3K 2V6. Phone (902) 442-0543. Email info@hempstonhome.com. Winners' list available on request after ${RULES_PENDING.winnersListAvailable}.`,
      },
    ],
  },
];
