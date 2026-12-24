import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const SRC_DIR = join(import.meta.dirname, "..");
const PUBLIC_DIR = join(SRC_DIR, "../public");
const ASSET_PATH = /\/(?:assets|bundled)\/[^"'`)\n]+\.(?:svg|png|jpe?g|webp|ico)/g;

test("every bundled asset path referenced in the source exists in public", () => {
  const paths = new Set(
    readdirSync(SRC_DIR, { recursive: true, encoding: "utf-8" })
      .filter((file) => /\.(tsx?|css)$/.test(file) && !file.includes(".test."))
      .flatMap((file) => readFileSync(join(SRC_DIR, file), "utf-8").match(ASSET_PATH) ?? []),
  );

  assert.ok(paths.size > 0);
  assert.deepEqual(
    [...paths].filter((path) => !existsSync(join(PUBLIC_DIR, path))),
    [],
  );
});
