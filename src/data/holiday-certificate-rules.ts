import { META_DISCLAIMER } from "./holiday-certificates.ts";

export type RuleBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: readonly string[] }
  | { type: "note"; text: string };

export type RuleSection = {
  id: string;
  heading: string;
  pendingLawyerReview?: boolean;
  blocks: readonly RuleBlock[];
};

export const RULES_BANNER = "Draft, pending legal review";

export const RULES_PREAMBLE = [
  "DRAFT FOR LAWYER REVIEW. NOT FOR PUBLICATION. Square brackets mark items still to be confirmed.",
  "NO PURCHASE NECESSARY. A purchase will not improve your chances of winning.",
  META_DISCLAIMER,
] as const;

export const HOLIDAY_RULE_SECTIONS: readonly RuleSection[] = [
  {
    id: "sponsor",
    heading: "1. Sponsor",
    pendingLawyerReview: true,
    blocks: [
      {
        type: "p",
        text: 'The Hempston Home Holiday Kitchen Prize Draw (the "Contest") is sponsored by 4603181 Nova Scotia Limited, carrying on business as Hempston Home, 6359 Bayne St, Halifax, Nova Scotia B3K 2V6 (the "Sponsor"). [CONFIRM legal name and address with Sean.]',
      },
      {
        type: "note",
        text: "Pending lawyer review: confirm the legal name and the Halifax address before this page is public.",
      },
    ],
  },
  {
    id: "period",
    heading: "2. Contest period",
    blocks: [
      {
        type: "p",
        text: 'The Contest begins on [START DATE, suggest December 8, 2026] at 12:00 AM Atlantic Time (AT) and ends on December 24, 2026 at 11:59 PM AT (the "Contest Period"). Entries received after the end of the Contest Period are not eligible. The Sponsor\'s server clock is the official time.',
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
      { type: "p", text: "Each person may enter once only. There are two ways to enter." },
      {
        type: "p",
        text: "(a) With a purchase. Buy a $1,500 Gift Certificate or a $5,000 Gift Certificate from the Sponsor during the Contest Period. Eligible buyers receive one automatic entry. The $500 Gift Certificates do not come with an entry. A purchase is not required to enter and does not improve your chances.",
      },
      {
        type: "p",
        text: "(b) Free entry, no purchase necessary. Go to hempstonhome.com/holiday-certificates [URL TBC] and complete the free entry form with your full name, email, phone number and Nova Scotia address, confirm that you are a Nova Scotia homeowner aged 19 or over, accept these rules, and EITHER upload your design proposal or floor plan on that page, OR email the plans to info@hempstonhome.com, OR submit a short written description of your kitchen project (about 25 to 100 words). Uploading or emailing plans is free and does not oblige you to buy. Either option is an equally valid entry. The Sponsor does not judge entries, and the quality of an upload or description has no effect on the draw.",
      },
      {
        type: "p",
        text: "One entry per person, whether by purchase or by the free method. Multiple entries from the same person (identified by name, email or phone) will be reduced to one. Automated, bulk or third-party entries are void. The Sponsor may disqualify anyone who tampers with the entry process.",
      },
      {
        type: "note",
        text: "[LAWYER: confirm the free entry method is of equivalent effort and convenience to buying, and whether a mail-in option is also needed.]",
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
          "Third prize (1): $5,000 towards a new Hempston kitchen. Approximate retail value: $5,000. The third prize may be combined with a Gift Certificate.",
        ],
      },
      {
        type: "p",
        text: "Total approximate retail value of all prizes: $40,000. [PRIZE AMOUNTS PENDING CHRIS'S CONFIRMATION.]",
      },
      {
        type: "p",
        text: "Prize conditions: Prizes are credits applied towards a Hempston Home project contracted with the Sponsor, and are subject to a signed contract, site measure and the Sponsor's normal scope and schedule. Any amount above the prize credit is paid by the winner. Taxes, permits, countertops, appliances, plumbing, electrical and installation are the winner's responsibility unless the Sponsor states otherwise in writing. [CONFIRM inclusions.] The prize credit must be used on a contract signed by [DATE TBC, suggest June 30, 2027]. [LAWYER: confirm any prize expiry is acceptable.] Prizes cannot be exchanged for cash or substituted by the winner. The Sponsor may substitute a prize of equal or greater value if a prize becomes unavailable. Prize credits may be transferred to another person only with the Sponsor's written consent.",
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
        text: "Three winners will be selected in a random draw from all eligible entries on or about [DRAW DATE, suggest January 5, 2027] at the Sponsor's office in Halifax, Nova Scotia. The first name drawn wins the grand prize, the second the second prize and the third the third prize. A person can win only one prize. [LAWYER: confirm.]",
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
        text: "Sample skill-testing question (final question set by the Sponsor): (15 x 4) + 20 - 8 = ? [TBC]",
      },
    ],
  },
  {
    id: "general",
    heading: "9. General conditions",
    blocks: [
      {
        type: "p",
        text: "By entering, entrants accept these rules and the decisions of the Sponsor, which are final on all matters relating to the Contest. Winners agree that their name, city and project photos may be used by the Sponsor for promotion, including on its website and social media, without further compensation. [LAWYER: confirm publicity wording and whether to allow a winner to opt out of a photo credit.] The Sponsor may cancel, suspend or amend the Contest if it cannot be run as planned for reasons beyond its control, including technical failure, fraud or any cause that corrupts or affects its fairness or integrity, subject to any requirement of law. The Sponsor is not responsible for lost, late, incomplete or misdirected entries or for technical problems.",
      },
    ],
  },
  {
    id: "privacy",
    heading: "10. Privacy",
    blocks: [
      {
        type: "p",
        text: "Personal information collected through the Contest (name, email, phone, address and uploaded plans or photos) is used to run the Contest, to verify eligibility, to contact and announce winners, and, only if the entrant opts in, to send Hempston Home news and offers. It is stored securely and will not be sold. Uploads and entry details of entrants who did not win will be deleted [90 days] after the draw unless the entrant asks for a project consultation. Entrants may withdraw consent or request access or deletion at info@hempstonhome.com. Marketing messages comply with Canada's Anti-Spam Legislation (CASL) and every message has an unsubscribe link. [LAWYER: confirm privacy wording and retention.]",
      },
    ],
  },
  {
    id: "certificates",
    heading: "11. Gift Certificates (for reference, separate from the Contest)",
    blocks: [
      {
        type: "p",
        text: "Certificates are on sale until December 24, 2026. The amount you paid never expires. One certificate per project, including the amount paid and the bonus value, is applied towards the final contract price of a kitchen or built-in booked by March 31, 2027. Certificates are transferable. [LAWYER: confirm compliance with Nova Scotia gift card rules, including refund and fee terms.]",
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
        text: "Hempston Home, 6359 Bayne St, Halifax, Nova Scotia B3K 2V6. Phone (902) 442-0543. Email info@hempstonhome.com. Winners' list available on request after [DATE TBC].",
      },
    ],
  },
];

export const RULES_CLOSING = "DRAFT. Prepared for lawyer review. Not legal advice.";
