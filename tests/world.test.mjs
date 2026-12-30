import assert from "node:assert";
import test from "node:test";
import { CATS, EVENTS, GDP, GDP_YEARS, imfRanking, ranking, STATUS } from "../lib/world.mjs";

test("events are ordered, labelled, and sourced unless marked as speculation", () => {
  EVENTS.forEach((e, i) => {
    assert.ok(CATS[e.cat] && STATUS[e.status], e.title);
    assert.ok(e.status === "speculation" ? !e.src : e.src?.[1].startsWith("https://"), e.title);
    if (i) assert.ok(e.year >= EVENTS[i - 1].year, e.title);
  });
});
test("GDP table is complete and ranks as the report says", () => {
  for (const v of Object.values(GDP)) assert.strictEqual(v.length, GDP_YEARS.length);
  assert.deepStrictEqual(ranking(2050).slice(0, 5).map((r) => r.name), ["China", "United States", "India", "Indonesia", "Germany"]);
  assert.strictEqual(ranking(2075)[1].name, "India");
});
test("IMF ranking ignores regional totals", () => {
  const rows = imfRanking({ USA: { 2027: 34000 }, IND: { 2027: 5000 }, WEQ: { 2027: 99999 } }, "2027");
  assert.deepStrictEqual(rows.map((r) => r.name), ["United States", "India"]);
});
