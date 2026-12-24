import assert from "node:assert/strict";
import test from "node:test";

import {
  FALLBACK_FAQS,
  FALLBACK_INDUSTRIES,
  FALLBACK_MARQUEE,
  FALLBACK_PLANS,
  FALLBACK_PROCESS_PHASES,
  FALLBACK_SECTION_CARDS,
  FALLBACK_SERVICE_CATEGORIES,
  FALLBACK_WHYSUB_CARDS,
} from "./fallback-content.ts";
import { parsePrice } from "./price.ts";

test("both locales have fallback content for every section", () => {
  for (const locale of ["id", "en"] as const) {
    for (const items of [
      FALLBACK_FAQS,
      FALLBACK_INDUSTRIES,
      FALLBACK_MARQUEE,
      FALLBACK_PLANS,
      FALLBACK_PROCESS_PHASES,
      FALLBACK_SERVICE_CATEGORIES,
      FALLBACK_WHYSUB_CARDS,
    ]) {
      assert.ok(items[locale].length > 0);
    }
    const sections = new Set(FALLBACK_SECTION_CARDS[locale].map((card) => card.section));
    assert.deepEqual([...sections].sort(), ["included", "payment", "terms", "trust"]);
  }
});

test("fallback prices use the currency of the locale", () => {
  assert.deepEqual(
    FALLBACK_PLANS.id.map((plan) => parsePrice(plan.price)),
    [2_900_000, 5_900_000, 8_900_000].map((price) => ({ price, currency: "IDR" })),
  );
  assert.deepEqual(
    FALLBACK_PLANS.en.map((plan) => parsePrice(plan.price)),
    [299, 599, 899].map((price) => ({ price, currency: "USD" })),
  );
});
