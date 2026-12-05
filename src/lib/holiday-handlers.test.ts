import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { test } from "node:test";
import {
  BONUS_LINE,
  BONUS_PERCENT,
  CHARITY_PERCENT,
  ENTRY_NEEDS_DETAIL,
  FEED_NS_LINE,
  SEO_DESCRIPTION,
  FILES_NOT_ACCEPTED,
  HOLIDAY_FILE_EXTENSIONS,
  HOLIDAY_MAX_FILE_BYTES,
  HOLIDAY_MAX_FILES,
  HOLIDAY_MAX_TOTAL_BYTES,
  HOLIDAY_PRIZES,
  HOLIDAY_TIERS,
  ENTRY_CLOSED_MESSAGE,
  ENTRY_CLOSES_AT,
  SALE_CLOSED_MESSAGE,
  SALE_ENDS_AT,
} from "../data/holiday-certificates.ts";
import {
  CONSULTATION_MAX_FILES,
  MAX_FILE_BYTES,
  MAX_TOTAL_BYTES,
  validateAttachment,
} from "./contact-attachments.ts";
import { RATE_LIMIT_MESSAGE, TURNSTILE_REJECT_MESSAGE } from "./contact-guard.ts";
import { hostedCheckoutForTier, safeCheckoutRedirect } from "./holiday-checkout.ts";
import { holidayBytesMatch } from "./holiday-file-sniff.ts";
import {
  handleHolidayBuy,
  handleHolidayEntry,
  type HolidayHandlerDeps,
  type HolidayOutboundMail,
} from "./holiday-handlers.ts";

const NOW = Date.parse("2026-12-05T15:00:00.000Z");
const AFTER_SALE = Date.parse("2026-12-25T05:00:00.000Z");
const ENTRY_NOON = Date.parse("2026-12-24T12:00:00-04:00");
const AFTER_ENTRY = ENTRY_NOON + 1000;

function protection(extra: Record<string, string> = {}) {
  return {
    company_website: "",
    formStartedAt: String(NOW - 10_000),
    "cf-turnstile-response": "test-token",
    ...extra,
  };
}

function buyFields(extra: Record<string, string> = {}) {
  return {
    tier: "500",
    quantity: "1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    phone: "(902) 555-0134",
    street: "6359 Example St",
    city: "Halifax",
    province: "Nova Scotia",
    postal: "B3K 2V6",
    contactConsent: "yes",
    ...protection(),
    ...extra,
  };
}

function entryFields(extra: Record<string, string> = {}) {
  return {
    name: "Ada Lovelace",
    email: "ada@example.com",
    phone: "(902) 555-0134",
    street: "6359 Example St",
    city: "Halifax",
    province: "Nova Scotia",
    postal: "B3K 2V6",
    description: "Galley kitchen with one window and oak upper cabinets.",
    homeowner: "yes",
    age19: "yes",
    contactConsent: "yes",
    ...protection(),
    ...extra,
  };
}

function post(url: string, fields: Record<string, string>, files: File[] = []) {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.set(key, value);
  for (const file of files) body.append("attachments", file);
  return new Request(url, {
    method: "POST",
    headers: { "x-real-ip": "203.0.113.10" },
    body,
  });
}

function harness(overrides: HolidayHandlerDeps = {}) {
  const sent: HolidayOutboundMail[] = [];
  const deps: HolidayHandlerDeps = {
    now: NOW,
    sendMail: async (message) => {
      sent.push(message);
    },
    rateLimit: async () => true,
    verifyHuman: async () => true,
    checkout: hostedCheckoutForTier,
    claimDraw: async () => "new",
    ...overrides,
  };
  return { sent, deps };
}

function jpeg(name = "kitchen.jpg", extra = "SECRETBYTES") {
  return new File([Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, ...Buffer.from(extra)])], name, {
    type: "image/jpeg",
  });
}

function pdf(name = "plan.pdf") {
  return new File([Buffer.from("%PDF-1.4\n1 0 obj\n")], name, { type: "application/pdf" });
}

async function bodyOf(response: Response) {
  return (await response.json()) as {
    ok: boolean;
    error?: string;
    checkout?: { ready: boolean; redirectUrl?: string };
  };
}

test("tier config keeps the three gift certificates at a 30 percent bonus", () => {
  assert.deepEqual(
    HOLIDAY_TIERS.map((tier) => [tier.name, tier.price, tier.credit, tier.includesDraw]),
    [
      ["$500 Gift Certificate", 500, 650, false],
      ["$1,500 Gift Certificate", 1500, 1950, true],
      ["$5,000 Gift Certificate", 5000, 6500, true],
    ],
  );
  assert.equal(BONUS_PERCENT, 30);
  assert.equal(BONUS_LINE, "Get 30% more");
  assert.deepEqual(
    HOLIDAY_TIERS.map((tier) => tier.offer),
    [
      "Pay $500, get $650",
      "Pay $1,500, get $1,950, with entry to our prize draw",
      "Pay $5,000, get $6,500, with entry to our prize draw",
    ],
  );
  for (const tier of HOLIDAY_TIERS) {
    assert.equal(tier.credit * 100, tier.price * (100 + BONUS_PERCENT));
  }
  assert.match(SEO_DESCRIPTION, /Gift certificates from \$500/);
  assert.equal(new Set(HOLIDAY_TIERS.map((tier) => tier.id)).size, 3);
  assert.deepEqual(
    HOLIDAY_PRIZES.map((prize) => prize.amount),
    [25000, 10000, 5000],
  );
  assert.equal(CHARITY_PERCENT, 5);
  assert.equal(SALE_ENDS_AT, "2026-12-24T23:59:59-04:00");
  assert.equal(HOLIDAY_MAX_FILES, CONSULTATION_MAX_FILES);
  assert.equal(HOLIDAY_MAX_FILE_BYTES, MAX_FILE_BYTES);
  assert.equal(HOLIDAY_MAX_TOTAL_BYTES, MAX_TOTAL_BYTES);
  for (const ext of HOLIDAY_FILE_EXTENSIONS) {
    const result = validateAttachment("consultation", { name: `room.${ext}`, type: "", size: 32 });
    assert.equal(result.ok, true, ext);
  }
  assert.equal((HOLIDAY_FILE_EXTENSIONS as readonly string[]).includes("svg"), false);
});

test("hosted checkout stays unwired and rejects unsafe redirects", () => {
  assert.deepEqual(hostedCheckoutForTier("500"), {
    ready: false,
    reason: "not_configured",
  });
  assert.deepEqual(
    safeCheckoutRedirect({ ready: true, redirectUrl: "https://checkout.example.test/pay" }),
    { ready: false },
  );
  assert.deepEqual(
    safeCheckoutRedirect({ ready: true, redirectUrl: "https://checkout.example.test/pay" }, [
      "checkout.example.test",
    ]),
    { ready: true, redirectUrl: "https://checkout.example.test/pay" },
  );
  assert.deepEqual(safeCheckoutRedirect({ ready: true, redirectUrl: "http://checkout.example" }), {
    ready: false,
  });
  assert.deepEqual(safeCheckoutRedirect({ ready: true, redirectUrl: "javascript:alert(1)" }), {
    ready: false,
  });
  assert.deepEqual(
    safeCheckoutRedirect({ ready: true, redirectUrl: "https://user:pass@checkout.example/pay" }, [
      "checkout.example",
    ]),
    { ready: false },
  );
});

test("buy handler emails a request and does not start a payment", async () => {
  const { sent, deps } = harness();
  const response = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields()),
    deps,
  );
  const body = await bodyOf(response);
  assert.equal(response.status, 200);
  assert.deepEqual(body, { ok: true, checkout: { ready: false } });
  assert.equal(sent.length, 2);
  assert.match(sent[0].subject, /^Certificate request to buy: Ada Lovelace$/);
  assert.match(sent[0].text, /REQUEST TO BUY/);
  assert.match(sent[1].text, /No payment has been taken yet/);
  assert.equal(sent[1].to, "ada@example.com");
  assert.match(sent[0].text, /No card was collected/);
  assert.match(sent[0].text, /Price each: \$500/);
  assert.match(sent[0].text, /\$650 towards your new Hempston kitchen/);
  assert.equal(/feed|charity|donat/i.test(sent[0].text), false);
  assert.equal(/feed|charity|donat/i.test(sent[1].text), false);
  assert.match(sent[0].text, /not configured/);
  assert.equal(sent[0].attachments.length, 0);
  assert.equal(/stripe|paypal|card number/i.test(sent[0].text), false);
});

test("a removed upgrade tier is not a certificate", async () => {
  const { sent, deps } = harness();
  const response = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields({ tier: "upgrade" })),
    deps,
  );
  assert.equal(response.status, 400);
  assert.equal(sent.length, 0);
});

test("buy handler rejects a missing choice, a long name, and a file", async () => {
  const missing = harness();
  const missingResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields({ tier: "" })),
    missing.deps,
  );
  assert.equal(missingResponse.status, 400);
  assert.match((await bodyOf(missingResponse)).error ?? "", /Choose a certificate/);
  assert.equal(missing.sent.length, 0);

  const longName = harness();
  const longResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields({ name: "A".repeat(101) })),
    longName.deps,
  );
  assert.equal(longResponse.status, 400);
  assert.match((await bodyOf(longResponse)).error ?? "", /under 100/);
  assert.equal(longName.sent.length, 0);

  const withFile = harness();
  const fileResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields(), [jpeg()]),
    withFile.deps,
  );
  assert.equal(fileResponse.status, 400);
  assert.equal((await bodyOf(fileResponse)).error, FILES_NOT_ACCEPTED);
  assert.equal(withFile.sent.length, 0);
});

test("buy handler drops honeypot and fast posts without emailing", async () => {
  const honeypot = harness();
  const honeypotResponse = await handleHolidayBuy(
    post(
      "http://localhost/api/holiday-certificates/buy",
      buyFields({ company_website: "https://spam.test" }),
    ),
    honeypot.deps,
  );
  assert.deepEqual(await bodyOf(honeypotResponse), { ok: true });
  assert.equal(honeypot.sent.length, 0);

  const fast = harness();
  const fastResponse = await handleHolidayBuy(
    post(
      "http://localhost/api/holiday-certificates/buy",
      buyFields({ formStartedAt: String(NOW - 200) }),
    ),
    fast.deps,
  );
  assert.deepEqual(await bodyOf(fastResponse), { ok: true });
  assert.equal(fast.sent.length, 0);
});

test("buy handler rate limits, checks Turnstile, and closes after December 24", async () => {
  const limited = harness({ rateLimit: async () => false });
  const limitedResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields()),
    limited.deps,
  );
  assert.equal(limitedResponse.status, 429);
  assert.equal((await bodyOf(limitedResponse)).error, RATE_LIMIT_MESSAGE);
  assert.equal(limited.sent.length, 0);

  let token = "";
  const challenged = harness({
    verifyHuman: async (value) => {
      token = value;
      return false;
    },
  });
  const challengedResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields()),
    challenged.deps,
  );
  assert.equal(challengedResponse.status, 400);
  assert.equal((await bodyOf(challengedResponse)).error, TURNSTILE_REJECT_MESSAGE);
  assert.equal(token, "test-token");
  assert.equal(challenged.sent.length, 0);

  const closed = harness({ now: AFTER_SALE });
  const closedResponse = await handleHolidayBuy(
    post(
      "http://localhost/api/holiday-certificates/buy",
      buyFields({ formStartedAt: String(AFTER_SALE - 10_000) }),
    ),
    closed.deps,
  );
  assert.equal(closedResponse.status, 400);
  assert.equal((await bodyOf(closedResponse)).error, SALE_CLOSED_MESSAGE);
  assert.equal(closed.sent.length, 0);
});

test("a future https checkout URL is passed through and unsafe URLs are not", async () => {
  const ready = harness({
    checkout: () => ({ ready: true, redirectUrl: "https://checkout.example.test/c/1" }),
  });
  const readyResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields()),
    ready.deps,
  );
  assert.deepEqual(await bodyOf(readyResponse), {
    ok: true,
    checkout: { ready: false },
  });
  assert.equal(ready.sent.length, 2);
  assert.equal(ready.sent[0].text.includes("checkout.example.test"), false);

  const script = harness({
    checkout: () => ({ ready: true, redirectUrl: "javascript:alert(1)" }),
  });
  const scriptResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields()),
    script.deps,
  );
  assert.deepEqual((await bodyOf(scriptResponse)).checkout, { ready: false });
});

test("buy handler strips header injection from the subject and hides mail errors", async () => {
  const injected = harness();
  const response = await handleHolidayBuy(
    post(
      "http://localhost/api/holiday-certificates/buy",
      buyFields({ name: "Ada\r\nBcc: evil@example.com" }),
    ),
    injected.deps,
  );
  assert.equal(response.status, 200);
  assert.equal(injected.sent[0].subject.includes("\n"), false);
  assert.equal(injected.sent[0].subject.includes("\r"), false);

  const failed = harness({
    sendMail: async () => {
      throw new Error("smtp secret-host down");
    },
  });
  const failedResponse = await handleHolidayBuy(
    post("http://localhost/api/holiday-certificates/buy", buyFields()),
    failed.deps,
  );
  assert.equal(failedResponse.status, 500);
  const failedBody = await bodyOf(failedResponse);
  assert.equal(failedBody.ok, false);
  assert.equal((failedBody.error ?? "").includes("secret-host"), false);
});

test("free entry accepts a description alone or a sniffed file alone", async () => {
  const described = harness();
  const describedResponse = await handleHolidayEntry(
    post(
      "http://localhost/api/holiday-certificates/entry",
      entryFields({ description: "A".repeat(20) }),
    ),
    described.deps,
  );
  assert.equal(describedResponse.status, 200);
  assert.match(described.sent[0].text, /FREE ENTRY/);
  assert.match(described.sent[0].text, /Optional marketing: no/);
  assert.equal(described.sent[0].attachments.length, 0);

  const uploaded = harness();
  const uploadedResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ description: "" }), [
      jpeg("current.jpg"),
    ]),
    uploaded.deps,
  );
  const uploadedBody = await bodyOf(uploadedResponse);
  assert.equal(uploadedResponse.status, 200);
  assert.equal(JSON.stringify(uploadedBody).includes("SECRETBYTES"), false);
  assert.equal(uploaded.sent[0].attachments.length, 1);
  assert.match(uploaded.sent[0].attachments[0].filename, /^[0-9a-f-]{36}\.jpg$/);
  assert.equal(uploaded.sent[0].attachments[0].filename.includes("current"), false);
  assert.equal(uploaded.sent[0].attachments[0].contentDisposition, "attachment");
  assert.match(uploaded.sent[0].text, /No public URL/);
  assert.match(uploaded.sent[0].text, /Sales lead/);
});

test("free entry requires a real description or a file, plus the confirmations", async () => {
  const empty = harness();
  const emptyResponse = await handleHolidayEntry(
    post(
      "http://localhost/api/holiday-certificates/entry",
      entryFields({ description: "too short" }),
    ),
    empty.deps,
  );
  assert.equal(emptyResponse.status, 400);
  assert.equal((await bodyOf(emptyResponse)).error, ENTRY_NEEDS_DETAIL);
  assert.equal(empty.sent.length, 0);

  const renter = harness();
  const renterResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ homeowner: "" })),
    renter.deps,
  );
  assert.equal(renterResponse.status, 400);
  assert.match((await bodyOf(renterResponse)).error ?? "", /Nova Scotia/);
  assert.equal(renter.sent.length, 0);

  const young = harness();
  const youngResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ age19: "no" })),
    young.deps,
  );
  assert.equal(youngResponse.status, 400);
  assert.match((await bodyOf(youngResponse)).error ?? "", /19/);

  const opted = harness();
  await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ marketingOptIn: "yes" })),
    opted.deps,
  );
  assert.match(opted.sent[0].text, /Optional marketing: yes/);
});

test("free entry rejects disguised files, Word, and a fake DWG", async () => {
  const exe = harness();
  const exeResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ description: "" }), [
      new File([Uint8Array.from([0x4d, 0x5a, 0x90, 0x00])], "photo.jpg", { type: "image/jpeg" }),
    ]),
    exe.deps,
  );
  assert.equal(exeResponse.status, 400);
  assert.match((await bodyOf(exeResponse)).error ?? "", /accepted plan type/);
  assert.equal(exe.sent.length, 0);

  const html = harness();
  const htmlResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ description: "" }), [
      new File([Buffer.from("<html><script>alert(1)</script></html>")], "plan.pdf", {
        type: "application/pdf",
      }),
    ]),
    html.deps,
  );
  assert.equal(htmlResponse.status, 400);
  assert.equal(html.sent.length, 0);

  const svg = harness();
  const svgResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ description: "" }), [
      new File([Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>")], "icon.svg", {
        type: "image/svg+xml",
      }),
    ]),
    svg.deps,
  );
  assert.equal(svgResponse.status, 400);
  assert.equal(svg.sent.length, 0);

  const heic = Buffer.alloc(20);
  heic.writeUInt32BE(20, 0);
  heic.write("ftyp", 4);
  heic.write("heic", 8);
  heic.write("mif1", 16);
  const good = harness();
  const goodResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ description: "" }), [
      new File([heic], "room.heic", { type: "image/heic" }),
      new File([Buffer.from("AC1027plan")], "house.dwg", { type: "application/acad" }),
      pdf(),
    ]),
    good.deps,
  );
  assert.equal(goodResponse.status, 200);
  assert.deepEqual(
    good.sent[0].attachments.map((file) => file.filename.replace(/^[0-9a-f-]+/, "id")),
    ["id.heic", "id.dwg", "id.pdf"],
  );

  const word = harness();
  const wordResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ description: "" }), [
      new File(
        [Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("word/document.xml")])],
        "notes.docx",
        { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
      ),
    ]),
    word.deps,
  );
  assert.equal(wordResponse.status, 400);
  assert.equal(word.sent.length, 0);

  const zip = harness();
  const zipResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields({ description: "" }), [
      new File(
        [Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("payload.exe")])],
        "notes.docx",
        { type: "application/zip" },
      ),
    ]),
    zip.deps,
  );
  assert.equal(zipResponse.status, 400);
  assert.equal(zip.sent.length, 0);
  assert.equal(holidayBytesMatch("notes.docx", Buffer.from("word/")), false);
});

test("free entry shares rate limits and drops spam before email", async () => {
  const limited = harness({ rateLimit: async () => false });
  const limitedResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields()),
    limited.deps,
  );
  assert.equal(limitedResponse.status, 429);
  assert.equal(limited.sent.length, 0);

  const honeypot = harness();
  const honeypotResponse = await handleHolidayEntry(
    post(
      "http://localhost/api/holiday-certificates/entry",
      entryFields({ company_website: "bot" }),
    ),
    honeypot.deps,
  );
  assert.deepEqual(await bodyOf(honeypotResponse), { ok: true });
  assert.equal(honeypot.sent.length, 0);

  const challenged = harness({ verifyHuman: async () => false });
  const challengedResponse = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields()),
    challenged.deps,
  );
  assert.equal(challengedResponse.status, 400);
  assert.equal((await bodyOf(challengedResponse)).error, TURNSTILE_REJECT_MESSAGE);
});

test("a gift needs a recipient, and a draw entry needs Nova Scotia", async () => {
  const gift = harness();
  const giftResponse = await handleHolidayBuy(
    post(
      "http://localhost/api/holiday-certificates/buy",
      buyFields({ givingGift: "yes", recipientName: "" }),
    ),
    gift.deps,
  );
  assert.equal(giftResponse.status, 400);
  assert.match((await bodyOf(giftResponse)).error ?? "", /recipient/i);
  assert.equal(gift.sent.length, 0);

  const away = harness();
  const awayResponse = await handleHolidayEntry(
    post(
      "http://localhost/api/holiday-certificates/entry",
      entryFields({ province: "Ontario", postal: "M5V 2T6" }),
    ),
    away.deps,
  );
  assert.equal(awayResponse.status, 400);
  assert.match((await bodyOf(awayResponse)).error ?? "", /Nova Scotia/);
  assert.equal(away.sent.length, 0);
});

test("a holiday certificate draw entry is counted once", async () => {
  const seen = new Set<string>();
  const first = harness({
    claimDraw: async (email) => {
      if (seen.has(email)) return "duplicate";
      seen.add(email);
      return "new";
    },
  });
  const bought = await handleHolidayBuy(
    post(
      "http://localhost/api/holiday-certificates/buy",
      buyFields({ tier: "1500", drawEntry: "yes" }),
    ),
    first.deps,
  );
  assert.equal(bought.status, 200);
  assert.match(first.sent[0].text, /Draw entry recorded/);

  const second = harness({
    claimDraw: async () => "duplicate",
  });
  const again = await handleHolidayEntry(
    post("http://localhost/api/holiday-certificates/entry", entryFields()),
    second.deps,
  );
  assert.equal(again.status, 200);
  assert.match(second.sent[0].text, /Count only one base entry/);
  assert.match(second.sent[0].text, /Instagram Story bonus entry/);
});

test("free entries close at noon on December 24 and certificate requests stay open", async () => {
  assert.equal(ENTRY_CLOSES_AT, "2026-12-24T12:00:00-04:00");
  assert.equal(ENTRY_NOON, Date.parse("2026-12-24T16:00:00.000Z"));

  const atNoon = harness({ now: ENTRY_NOON });
  const noonEntry = await handleHolidayEntry(
    post(
      "http://localhost/api/holiday-certificates/entry",
      entryFields({ formStartedAt: String(ENTRY_NOON - 10_000) }),
    ),
    atNoon.deps,
  );
  assert.equal(noonEntry.status, 200);
  assert.match(atNoon.sent[0].text, /Christmas Eve, December 24, 2026/);

  const afterNoon = harness({ now: AFTER_ENTRY });
  const lateEntry = await handleHolidayEntry(
    post(
      "http://localhost/api/holiday-certificates/entry",
      entryFields({ formStartedAt: String(AFTER_ENTRY - 10_000) }),
    ),
    afterNoon.deps,
  );
  assert.equal(lateEntry.status, 400);
  assert.equal((await bodyOf(lateEntry)).error, ENTRY_CLOSED_MESSAGE);
  assert.equal(afterNoon.sent.length, 0);

  const lateBuy = harness({ now: AFTER_ENTRY });
  const bought = await handleHolidayBuy(
    post(
      "http://localhost/api/holiday-certificates/buy",
      buyFields({
        tier: "1500",
        drawEntry: "yes",
        formStartedAt: String(AFTER_ENTRY - 10_000),
      }),
    ),
    lateBuy.deps,
  );
  assert.equal(bought.status, 200);
  assert.match(lateBuy.sent[0].text, /not entered/);
  assert.equal(lateBuy.sent[0].text.includes("Draw entry recorded"), false);
  assert.match(lateBuy.sent[1].text, /not entered/);

  const closed = harness({ now: AFTER_SALE });
  const response = await handleHolidayEntry(
    post(
      "http://localhost/api/holiday-certificates/entry",
      entryFields({ formStartedAt: String(AFTER_SALE - 10_000) }),
    ),
    closed.deps,
  );
  assert.equal(response.status, 400);
  assert.equal((await bodyOf(response)).error, ENTRY_CLOSED_MESSAGE);
  assert.equal(closed.sent.length, 0);
});

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const item of value) collectStrings(item, out);
  else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
  return out;
}

test("rendered holiday copy has no bracket placeholders, charity mention, or em dash", async () => {
  const page = await import("../data/holiday-certificates.ts");
  const rules = await import("../data/holiday-certificate-rules.ts");
  const rendered = collectStrings({
    hero: page.HOLIDAY_HERO,
    intro: page.CERTIFICATE_INTRO,
    terms: page.CERTIFICATE_TERMS,
    finePrint: page.CERTIFICATE_FINE_PRINT,
    hst: page.HST_NOTE,
    tiers: page.HOLIDAY_TIERS,
    prizes: page.HOLIDAY_PRIZES,
    uses: page.GIFT_USES,
    how: page.HOW_IT_WORKS,
    faq: page.HOLIDAY_FAQ,
    why: page.WHY_HEMPSTON,
    draw: [
      page.DRAW_EYEBROW,
      page.DRAW_INTRO,
      page.DRAW_PLAN_LINE,
      page.DRAW_AUTO_LINE,
      page.DRAW_PLAN_DELIVERY,
      page.DRAW_BONUS_BEFORE,
      page.DRAW_BONUS_NAME,
      page.DRAW_BONUS_AFTER,
      page.DRAW_BASE_LIMIT,
      page.DRAW_FINE_PRINT,
      page.META_DISCLAIMER,
      page.SKILL_TESTING_NOTE,
    ],
    summary: page.RULES_SUMMARY,
    payment: [
      page.PAYMENT_CARD_NOTE,
      page.PAYMENT_CARD_CLOSED,
      page.PAYMENT_ETRANSFER,
      page.PAYMENT_CHEQUE,
    ],
    seo: [page.SEO_TITLE, page.SEO_DESCRIPTION],
    forms: [page.BUY_TERMS, page.ENTRY_TERMS, page.BUY_CONFIRMATION, page.ENTRY_CONFIRMATION],
    rulesTitle: rules.RULES_TITLE,
    rulesPreamble: rules.RULES_PREAMBLE,
    rules: rules.HOLIDAY_RULE_SECTIONS,
    pending: rules.RULES_PENDING,
  }).join("\n");

  assert.equal(rendered.includes("["), false);
  assert.equal(rendered.includes("]"), false);
  assert.equal(rendered.includes("\u2014"), false);
  assert.equal(rendered.includes("\u2013"), false);
  assert.equal(/feed|charity|donat/i.test(rendered), false);
  assert.equal(page.FEED_NS_CREDIT_ENABLED, false);
  assert.equal(page.CHARITY_BODY, "");
  assert.equal(page.charityCopy(false), "");
  assert.equal(page.charityCopy(true), FEED_NS_LINE);
  assert.match(rendered, /Pay \$500, get \$650/);
  assert.match(rendered, /Pay \$1,500, get \$1,950, with entry to our prize draw/);
  assert.match(rendered, /Pay \$5,000, get \$6,500, with entry to our prize draw/);
  assert.match(page.HOLIDAY_HERO.chance, /up to \$25,000 towards your new kitchen/);
  assert.equal(
    page.HOLIDAY_HERO.finePrint,
    "No purchase necessary. See full rules at hempstonhome.com/holiday-certificates.",
  );
  assert.equal(
    page.CERTIFICATE_TERMS,
    "The amount you paid never expires. The bonus value applies to a kitchen booked by March 31, 2027. One certificate per project, applied towards the final contract price, and transferable.",
  );
  assert.equal(rules.RULES_PENDING.startDate, "December 8, 2026");
  assert.equal(rules.RULES_PENDING.contractDeadline, "June 30, 2027");
  assert.equal(rules.RULES_PENDING.drawDate, "December 24, 2026");
  assert.equal(rules.RULES_PENDING.nonWinnerDeletion, "90 days");
  assert.equal(rules.RULES_PENDING.winnersListAvailable, "January 31, 2027");
  assert.match(rendered, /December 8, 2026/);
  assert.match(rendered, /June 30, 2027/);
  assert.equal(page.HOLIDAY_HERO.drawn, "Winners drawn Christmas Eve.");
  assert.equal(page.DRAW_EYEBROW, "Prize draw · Three winners");
  assert.equal(page.DRAW_SUBLINE, "Winners drawn Christmas Eve, December 24");
  assert.equal(page.DRAW_INTRO, "Three winners will be drawn on Christmas Eve, December 24, 2026.");
  assert.equal(page.HOLIDAY_HERO.h1Lead, "Give the gift of");
  assert.equal(page.HOLIDAY_HERO.h1Italic, "a new kitchen");
  assert.match(page.HOLIDAY_HERO.imageAlt, /ivory satin bow/);
  assert.deepEqual(
    page.HOLIDAY_PRIZES.map((prize) => prize.detail),
    [
      "towards a full custom Hempston kitchen",
      "towards a custom Hempston kitchen island",
      "towards a new Hempston kitchen",
    ],
  );
  assert.match(rendered, /Entries close December 24, 2026 at 12:00 PM \(noon\) AT/);
  assert.match(
    rendered,
    /Only certificates bought by 12:00 PM \(noon\) AT on December 24, 2026 are entered/,
  );
  assert.equal(page.SEO_TITLE, "Holiday Gift Certificates | Hempston Home");
  assert.equal(
    page.RULES_PAGE_TITLE,
    "Holiday Gift Certificates: Prize Draw Rules | Hempston Home",
  );
  assert.equal(page.HOLIDAY_HERO.eyebrow, "HOLIDAY GIFT CERTIFICATES");
  assert.equal(page.HOLIDAY_HERO.h1, "Give the gift of a new kitchen");
  assert.equal(page.HOLIDAY_PATH, "/holiday-certificates");
  assert.match(
    rendered,
    /Each person receives one entry, plus one bonus entry for sharing the Sponsor's holiday Story/,
  );
  assert.match(rendered, /\(c\) Bonus entry: share our Story \(Instagram only\)/);
  assert.match(
    rendered,
    /One base entry per person, whether by purchase or by the free method, plus one bonus entry under \(c\)/,
  );
  assert.match(rendered, /How do I get a bonus entry/);
  assert.match(rendered, /The bonus is on Instagram Stories only/);
  assert.match(rendered, /plus one Instagram Story bonus entry \(two at most\)/);
  assert.equal(rendered.includes("One entry per person."), false);
  assert.equal(rendered.includes("Each person may enter once only"), false);
  assert.match(rules.RULES_PREAMBLE.join(" "), /Instagram or Facebook \(Meta\)/);
  assert.equal(rendered.includes("early January"), false);
  assert.equal(rendered.includes("11:59 PM"), false);
  assert.match(rendered, /deleted 90 days after the draw/);
  assert.match(rendered, /after January 31, 2027/);
  assert.equal(rendered.includes("Upgrade Certificate"), false);
  assert.equal(rendered.includes("lawyer"), false);
  assert.equal(rendered.includes("Pending"), false);
});
