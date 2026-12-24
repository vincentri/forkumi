import assert from "node:assert/strict";
import test from "node:test";

import {
  FALLBACK_COMPARE,
  FALLBACK_FAQS,
  FALLBACK_INDUSTRIES,
  FALLBACK_MARQUEE,
  FALLBACK_PLANS,
  FALLBACK_PORTFOLIOS,
  FALLBACK_PROCESS_PHASES,
  FALLBACK_SECTION_CARDS,
  FALLBACK_SERVICE_CATEGORIES,
  FALLBACK_WHYSUB_CARDS,
} from "./fallback-content.ts";
import { getFrontPageSettings, resolveAssetUrl } from "./front-page-settings.ts";
import { parsePrice } from "./price.ts";

test("both locales have fallback content for every section", () => {
  for (const locale of ["id", "en"] as const) {
    for (const items of [
      FALLBACK_FAQS,
      FALLBACK_INDUSTRIES,
      FALLBACK_MARQUEE,
      FALLBACK_PLANS,
      FALLBACK_PORTFOLIOS,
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

test("fallback portfolio images stay on the web origin", () => {
  for (const item of FALLBACK_PORTFOLIOS.id) {
    assert.equal(resolveAssetUrl(item.image), item.image);
  }
});

test("the home page features a portfolio item that exists", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 500 }));
  for (const locale of ["id", "en"] as const) {
    const { homeFeaturedPortfolioId } = await getFrontPageSettings(locale);
    assert.ok(FALLBACK_PORTFOLIOS[locale].some((item) => item.id === homeFeaturedPortfolioId));
  }
});

test("every comparison row has one cell per column", () => {
  for (const { categories, rows } of Object.values(FALLBACK_COMPARE)) {
    assert.ok(rows.length > 0);
    assert.ok(rows.every((row) => row.cells.length === categories.length));
  }
});
