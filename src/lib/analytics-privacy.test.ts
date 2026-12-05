import assert from "node:assert/strict";
import { test } from "node:test";
import { stripAnalyticsEvent } from "./analytics-privacy.ts";

test("page views drop query strings and fragments", () => {
  const event = stripAnalyticsEvent({
    type: "pageview" as const,
    url: "https://www.hempstonhome.com/contact?email=person@example.com&token=secret#notes",
  });
  assert.deepEqual(event, {
    type: "pageview",
    url: "https://www.hempstonhome.com/contact",
  });
});

test("a relative path is kept and still stripped", () => {
  const event = stripAnalyticsEvent({
    url: "/custom-cabinetry-halifax?phone=9025550100",
  });
  assert.equal(event?.url, "https://www.hempstonhome.com/custom-cabinetry-halifax");
});

test("an unreadable url is not sent", () => {
  assert.equal(stripAnalyticsEvent({ url: "http://[" }), null);
});
