import assert from "node:assert";
import test from "node:test";
import { leaning, SCENARIOS } from "../lib/ai.mjs";
import { DECLINING, ERAS, familyRanking, FAMILIES, GROWING, YEARS } from "../lib/jobs.mjs";

test("job data is complete and ordered", () => {
  for (const v of Object.values(FAMILIES)) assert.strictEqual(v.length, YEARS.length);
  for (const y of YEARS) assert.ok(ERAS[y], String(y));
  assert.ok(GROWING.every(([, v]) => v > 0) && DECLINING.every(([, v]) => v < 0));
  assert.strictEqual(familyRanking(2050)[0].name, "Green energy and climate");
});
test("every combination of answers leads to a known scenario, and all four are reachable", () => {
  const seen = new Set();
  for (let i = 0; i < 16; i++) seen.add(leaning({ control: !!(i & 1), safety: !!(i & 2), share: !!(i & 4), jobs: !!(i & 8) }));
  assert.deepStrictEqual([...seen].sort(), Object.keys(SCENARIOS).sort());
});
