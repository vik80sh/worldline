// Monte Carlo projection in today's money (inflation already removed). All rules are simplifications.
export const FIRST = 2027, LAST = 2050;
const RUNS = 1000;

// Seeded random numbers: the same inputs always give the same answer.
function rng(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];

export function simulate(p) {
  const c = p.choices, a = p.assume;
  let mean = (1 + a.ret / 100) / (1 + a.inflation / 100) - 1, vol = a.vol / 100;
  const years = LAST - FIRST + 1, retire = p.retireAge || 65;
  const putIn = [];
  const wealth = [], income = [], spend = [];
  for (let i = 0; i < years; i++) { wealth.push([]); income.push([]); spend.push([]); putIn.push([]); }

  for (let run = 0; run < RUNS; run++) {
    const r = rng(1000 + run);
    let w = p.savings, own = p.savings, pay = p.income * 12, cost = p.spend * 12, shocks = 0;
    for (let i = 0; i < years; i++) {
      const year = FIRST + i, age = p.age + year - 2026;
      // Draw the same random numbers every year so changing a choice compares like with like.
      const luck = normal(r), jobDraw = r();
      const before = pay;
      if (age < retire) pay *= 1 + (age < 50 ? a.growth : a.growth * 0.3) / 100;
      else pay = 0;
      if (year >= 2029 && pay > 0 && shocks < 2 && jobDraw < 0.07 * p.exposure) {
        shocks++;
        pay *= c.ai === "shared" ? 0.82 : 0.65;
      }
      if (year === 2032 && p.job === "driver") pay *= c.cars === "ban" ? 0.55 : 0.8;
      // Lifestyle follows 30% of any raise or cut.
      cost = Math.max(p.spend * 12 * 0.8, cost + 0.3 * (pay > 0 ? pay - before : 0));
      let outgo = cost;
      if (year >= 2032) outgo *= c.cars === "ban" ? 0.95 : 0.97;
      if (year >= 2035 && c.taxi === "everyone") outgo *= 1.01;
      let m = mean, v = vol;
      if (year >= 2029 && c.ai === "owners") m += 0.004;
      if (year >= 2038) { m += c.science === "race" ? 0.007 : 0.002; if (c.science === "race") v += 0.04; }
      const ret = Math.max(-0.5, m + v * luck);
      w = (w > 0 ? w * (1 + ret) : w) + pay - outgo;
      own += pay - outgo;
      putIn[i].push(own);
      wealth[i].push(w); income[i].push(pay / 12); spend[i].push(outgo / 12);
    }
  }

  const rows = wealth.map((list, i) => {
    const s = list.slice().sort((x, y) => x - y);
    const inc = income[i].slice().sort((x, y) => x - y), sp = spend[i].slice().sort((x, y) => x - y);
    return { year: FIRST + i, age: p.age + FIRST + i - 2026, low: pct(s, 0.1), mid: pct(s, 0.5), high: pct(s, 0.9),
      income: pct(inc, 0.5), spend: pct(sp, 0.5), putIn: pct(putIn[i].slice().sort((x, y) => x - y), 0.5) };
  });
  // Work becomes optional when savings cover yearly spending at the chosen withdrawal rate.
  const free = rows.find((x) => x.mid >= (x.spend * 12) / (a.withdraw / 100));
  const goalYear = Math.min(LAST, Math.max(FIRST, 2026 + p.goalAge - p.age));
  const hit = wealth[goalYear - FIRST].filter((w) => w >= p.goal).length / RUNS;
  return { rows, freeAge: free ? free.age : null, goalYear, goalChance: hit };
}

// Extra monthly saving needed for an even chance of the goal. null means not reachable by saving alone.
export function extraNeeded(p) {
  const chance = (extra) => simulate({ ...p, spend: p.spend - extra }).goalChance;
  if (chance(0) >= 0.5) return 0;
  let lo = 0, hi = p.spend;
  if (chance(hi) < 0.5) return null;
  for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (chance(mid) >= 0.5) hi = mid; else lo = mid; }
  return hi;
}

// Climate models run hot or cold for a given place. Rescale each calendar month so the model matches the
// observed mean and spread over the overlap years, then count days above the limit.
export function hotDays(observed, modelled, limit = 35) {
  const stats = (data, from, to) => {
    const months = Array.from({ length: 12 }, () => []);
    data.time.forEach((d, i) => {
      const y = +d.slice(0, 4), v = data.temperature_2m_max[i];
      if (v !== null && y >= from && y <= to) months[+d.slice(5, 7) - 1].push(v);
    });
    return months.map((m) => {
      const mean = m.reduce((a, b) => a + b, 0) / m.length;
      return { mean, sd: Math.sqrt(m.reduce((a, b) => a + (b - mean) ** 2, 0) / m.length) || 1 };
    });
  };
  const from = +observed.time[0].slice(0, 4), to = +observed.time[observed.time.length - 1].slice(0, 4);
  const o = stats(observed, from, to), m = stats(modelled, from, to), years = {};
  modelled.time.forEach((d, i) => {
    const v = modelled.temperature_2m_max[i], k = +d.slice(5, 7) - 1, y = +d.slice(0, 4);
    if (v === null) return;
    years[y] = (years[y] || 0) + (o[k].mean + ((v - m[k].mean) * o[k].sd) / m[k].sd > limit ? 1 : 0);
  });
  const list = Object.keys(years).map(Number).sort((a, b) => a - b);
  // Single years swing widely, so each point is the average of up to eleven years around it.
  return list.map((year) => {
    const near = list.filter((y) => Math.abs(y - year) <= 5);
    return { year, days: near.reduce((a, y) => a + years[y], 0) / near.length };
  });
}


// Changes a person could make. Each is re-simulated, so the effect shown is what this model actually computes.
export const LEVERS = [
  { id: "save", title: "Save 10% of income more", how: "Spend that much less every month.", apply: (p) => ({ ...p, spend: Math.max(0, p.spend - p.income * 0.1) }) },
  { id: "earn", title: "Raise your income 15%", how: "A promotion, job change or side income, starting now.", apply: (p) => ({ ...p, income: p.income * 1.15 }) },
  { id: "skill", title: "Get good at working with AI", how: "Assumed to cut your job-disruption risk by 40%.", apply: (p) => ({ ...p, exposure: p.exposure * 0.6 }) },
  { id: "invest", title: "Take more investment risk", how: "Assumed +1.5% return a year, with bigger swings.", apply: (p) => ({ ...p, assume: { ...p.assume, ret: p.assume.ret + 1.5, vol: p.assume.vol + 4 } }) },
  { id: "later", title: "Work until 70", how: "Five more earning years.", apply: (p) => ({ ...p, retireAge: 70 }) },
  { id: "wait", title: "Give the goal 5 more years", how: "Same target, later date.", apply: (p) => ({ ...p, goalAge: p.goalAge + 5 }) },
];

export function applyLevers(p, ids) {
  return LEVERS.filter((l) => ids.includes(l.id)).reduce((acc, l) => l.apply(acc), p);
}

export function compareLevers(p, active) {
  const base = simulate(applyLevers(p, active));
  return LEVERS.map((l) => {
    const on = active.includes(l.id);
    const other = simulate(applyLevers(p, on ? active.filter((x) => x !== l.id) : [...active, l.id]));
    const [without, withIt] = on ? [other, base] : [base, other];
    return { ...l, on, chance: withIt.goalChance - without.goalChance, wealth: withIt.rows.at(-1).mid - without.rows.at(-1).mid, freeAge: withIt.freeAge, wasFree: without.freeAge };
  }).sort((a, b) => b.wealth - a.wealth);
}

// Every combination of the four decisions, best 2050 outcome first.
export function allFutures(p) {
  const keys = { ai: ["shared", "owners"], cars: ["mix", "ban"], taxi: ["rich", "everyone"], science: ["careful", "race"] };
  let combos = [{}];
  for (const [k, values] of Object.entries(keys)) combos = combos.flatMap((c) => values.map((v) => ({ ...c, [k]: v })));
  return combos.map((choices) => {
    const r = simulate({ ...p, choices });
    return { choices, low: r.rows.at(-1).low, mid: r.rows.at(-1).mid, freeAge: r.freeAge };
  }).sort((a, b) => b.mid - a.mid);
}

export function milestones(p, result) {
  const out = [], first = (test) => result.rows.find(test);
  const add = (row, text) => row && out.push({ year: row.year, age: row.age, text });
  add(first((r) => r.mid >= p.savings * 2 && p.savings > 0), "Your savings have doubled");
  add(first((r) => r.mid >= p.goal), "You reach your goal");
  add(result.freeAge && first((r) => r.age === result.freeAge), "Work becomes optional");
  add(first((r) => r.mid - r.putIn > r.putIn - p.savings && r.putIn > p.savings), "Investment growth passes the money you added");
  add(first((r) => r.age === (p.retireAge || 65)), "Your salary stops");
  add(first((r) => r.mid < 0), "Savings run out");
  return out.sort((a, b) => a.year - b.year);
}
