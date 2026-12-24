import assert from "node:assert/strict";
import test from "node:test";

import { whatsappEnquiryUrl } from "./whatsapp.ts";

const enquiry = {
  locale: "en",
  name: "Ana",
  email: "ana+work@example.com",
  message: "1 + 1 & more?",
} as const;

test("prefills the enquiry and replaces the default text", () => {
  const url = whatsappEnquiryUrl("https://wa.me/6580892716?text=Halo%20Forkumi!", {
    ...enquiry,
    pkg: "Basic",
  });
  assert.ok(url.startsWith("https://wa.me/6580892716?text="));
  assert.ok(!url.includes("+"));
  assert.equal(
    new URL(url).searchParams.get("text"),
    "Hi Forkumi! I'm Ana.\nEmail: ana+work@example.com\nPlan of interest: Basic\n\n1 + 1 & more?",
  );
});

test("keeps other link params and skips an empty plan", () => {
  const url = new URL(
    whatsappEnquiryUrl("https://api.whatsapp.com/send?phone=6580892716", {
      ...enquiry,
      locale: "id",
    }),
  );
  assert.equal(url.searchParams.get("phone"), "6580892716");
  assert.ok(!url.searchParams.get("text")?.includes("Paket diminati"));
});
