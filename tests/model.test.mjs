import assert from "node:assert";
import test from "node:test";
import { allFutures, applyLevers, compareLevers, extraNeeded, hotDays, milestones, simulate } from "../lib/model.mjs";

const base = { age: 32, job: "software", exposure: 0.6, savings: 1500000, income: 150000, spend: 90000, goal: 50000000, goalAge: 50,
  choices: { ai: "owners", cars: "mix", taxi: "rich", science: "careful" }, assume: { inflation: 5, ret: 10, growth: 3, vol: 12, withdraw: 3.3 } };

test("24 years, ordered ranges, repeatable", () => {
  const a = simulate(base);
  assert.strictEqual(a.rows.length, 24);
  a.rows.forEach((r) => assert.ok(r.low <= r.mid && r.mid <= r.high));
  assert.deepStrictEqual(simulate(base), a);
});
test("more income never hurts", () => {
  assert.ok(simulate({ ...base, income: 200000 }).rows[13].mid > simulate(base).rows[13].mid);
});
test("sharing AI gains lowers the downside for an exposed job", () => {
  const p = { ...base, exposure: 0.75, assume: { ...base.assume, vol: 0 } };
  assert.ok(simulate({ ...p, choices: { ...p.choices, ai: "shared" } }).rows[13].low > simulate(p).rows[13].low);
});
test("pay stops at 65", () => {
  assert.strictEqual(simulate({ ...base, age: 60 }).rows[23].income, 0);
});
test("extra saving reaches an even chance, or says it cannot", () => {
  const p = { ...base, goal: 40000000 };
  const x = extraNeeded(p);
  if (x > 0) assert.ok(simulate({ ...p, spend: p.spend - x }).goalChance >= 0.5);
  assert.strictEqual(extraNeeded({ ...base, goal: 1e12 }), null);
  assert.strictEqual(extraNeeded({ ...base, goal: 1 }), 0);
});
test("hotDays removes a model that runs hot", () => {
  const series = (offset, last) => {
    const time = [], temperature_2m_max = [];
    for (let y = 2016; y <= last; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 20; d++) {
      time.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
      temperature_2m_max.push(25 + (d % 10) + offset);
    }
    return { time, temperature_2m_max };
  };
  const out = hotDays(series(0, 2025), series(5, 2030));
  assert.ok(out.every((d) => d.days === 0), "observed never exceeds 35, so neither should the corrected model");
});
test("levers that add money improve the outcome and can be stacked", () => {
  const by = Object.fromEntries(compareLevers(base, []).map((l) => [l.id, l]));
  for (const id of ["save", "earn", "later"]) assert.ok(by[id].wealth >= 0, id);
  assert.ok(applyLevers(base, ["earn", "save"]).spend < base.spend);
  assert.ok(compareLevers(base, ["earn"]).find((l) => l.id === "earn").on);
});
test("all 16 futures, best first", () => {
  const f = allFutures(base);
  assert.strictEqual(f.length, 16);
  assert.ok(f[0].mid >= f[15].mid);
});
test("milestones are in year order", () => {
  const y = milestones(base, simulate(base)).map((m) => m.year);
  assert.deepStrictEqual(y, [...y].sort());
});
