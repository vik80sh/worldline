"use client";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { CHOICES, COUNTRIES, EVENTS, JOBS } from "../lib/data.mjs";
import { FIRST, LAST, LEVERS, allFutures, applyLevers, compareLevers, extraNeeded, milestones, simulate } from "../lib/model.mjs";
import { useClimate, useCountryData, useTween } from "./hooks.js";
import Chart from "./Chart.js";
import Globe from "./Globe.js";
import { Futures, Letter, LifeWeeks } from "./Extras.js";

const LIMITS = { age: [16, 80], savings: [0, 1e12], income: [0, 1e10], spend: [0, 1e10], goal: [1, 1e13], goalAge: [18, 100], inflation: [0, 30], ret: [-5, 30], growth: [-10, 20], vol: [0, 40], withdraw: [1, 10] };
const startFor = (code) => {
  const c = COUNTRIES[code];
  return { country: code, city: c.city, age: 32, job: "software", goalAge: 50, inflation: c.inflation, ret: c.ret, growth: c.growth, vol: 12, withdraw: 3.3, ...c.sample };
};

function toProfile(f, choices) {
  const p = {}, bad = [];
  for (const [k, [min, max]] of Object.entries(LIMITS)) {
    const v = f[k] === "" ? NaN : Number(f[k]);
    if (!(v >= min && v <= max)) bad.push(k);
    p[k] = v;
  }
  if (bad.length) return { bad };
  return { p: { ...p, job: f.job, exposure: JOBS[f.job][1], choices, assume: { inflation: p.inflation, ret: p.ret, growth: p.growth, vol: p.vol, withdraw: p.withdraw } }, bad };
}

function Stat({ label, value, format, note, delta }) {
  const shown = useTween(value ?? 0);
  return (
    <div className="stat">
      <span>{label}</span>
      <b>{value === null ? format(null) : format(shown)}</b>
      <small>{note}</small>
      {delta && <em key={delta.text} className={delta.good ? "up" : "down"}>{delta.text}</em>}
    </div>
  );
}

// Keeps what you typed while you look at other tabs. Lives in memory only.
const kept = {};

// The simulations take a moment, so show the page first and fill it in straight after.
// Without this the tab click seems to freeze.
export default function Worldline() {
  const [ready, setReady] = useState(false);
  // Wait for the browser to paint once before starting the heavy work.
  useEffect(() => {
    let timer;
    const frame = requestAnimationFrame(() => (timer = setTimeout(() => setReady(true))));
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, []);
  if (ready) return <Finance />;
  return (
    <main>
      <section className="intro"><h1>Your finances in that future</h1><p>Working out your futures…</p></section>
    </main>
  );
}

function Finance() {
  const [form, setForm] = useState(() => kept.form || startFor("IN"));
  const [choices, setChoices] = useState(() => kept.choices || { ai: "owners", cars: "mix", taxi: "rich", science: "careful" });
  useEffect(() => { kept.form = form; kept.choices = choices; }, [form, choices]);
  const [year, setYear] = useState(2035);
  const [active, setActive] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [city, setCity] = useState(form.city);
  const [last, setLast] = useState(null);
  // Change badges appear only after the visitor does something, not when live data first arrives.
  // A ref, not state: re-rendering during the capture phase would revert the input before onChange sees it.
  const touched = useRef(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const world = useCountryData(form.country);
  const climate = useClimate(city, form.country);
  useEffect(() => { if (world.inflation !== undefined && !kept.inflationFor?.[form.country]) { set("inflation", world.inflation); (kept.inflationFor ||= {})[form.country] = true; } }, [world.inflation]);
  useEffect(() => {
    if (!playing) return;
    if (year >= LAST) return setPlaying(false);
    const id = setTimeout(() => setYear(year + 1), 650);
    return () => clearTimeout(id);
  }, [playing, year]);

  const { p: typed, bad } = toProfile(form, choices);
  const [valid, setValid] = useState(typed);
  const key = JSON.stringify(typed);
  useEffect(() => { if (typed) setValid(typed); }, [key]);
  // Heavy recalculation runs at low priority, so typing and dragging stay smooth.
  const base = useDeferredValue(valid);

  const plan = useMemo(() => applyLevers(base, active), [base, active]);
  const result = useMemo(() => simulate(plan), [plan]);
  const levers = useMemo(() => compareLevers(base, active), [base, active]);
  const futures = useMemo(() => allFutures(plan), [plan]);
  const extra = useMemo(() => extraNeeded(plan), [plan]);
  const marks = useMemo(() => milestones(plan, result), [plan, result]);

  const c = COUNTRIES[form.country];
  const money = (v) => new Intl.NumberFormat(c.locale === "de-DE" ? "en-IE" : c.locale, { style: "currency", currency: c.cur, maximumFractionDigits: 2, notation: "compact" }).format(v);
  const row = result.rows[year - FIRST], end = result.rows.at(-1);
  const at = (y) => result.rows[y - FIRST];
  const home = climate.home, place = home?.name || city;
  const hot = climate.years?.find((d) => d.year === year)?.days;
  const life = (world.life || c.life) + (year - 2025) * 0.15 + (year >= 2038 ? (choices.science === "race" ? 5 : 3) : 0);
  const chance = Math.round(result.goalChance * 100);

  // Show what the latest change did, compared with the result before it.
  useEffect(() => { setLast((l) => ({ prev: l?.now, now: { wealth: end.mid, chance, free: result.freeAge } })); }, [end.mid, chance, result.freeAge]);
  const delta = (kind) => {
    const a = last?.prev, b = last?.now;
    if (!a || !touched.current) return null;
    if (kind === "wealth" && a.wealth !== b.wealth) return { good: b.wealth > a.wealth, text: (b.wealth > a.wealth ? "+" : "−") + money(Math.abs(b.wealth - a.wealth)) };
    if (kind === "chance" && a.chance !== b.chance) return { good: b.chance > a.chance, text: `${b.chance > a.chance ? "+" : "−"}${Math.abs(b.chance - a.chance)} points` };
    if (kind === "free" && a.free && b.free && a.free !== b.free) return { good: b.free < a.free, text: `${Math.abs(a.free - b.free)} years ${b.free < a.free ? "sooner" : "later"}` };
    return null;
  };

  const pickChoice = (id, value, from) => { setChoices((x) => ({ ...x, [id]: value })); setYear((y) => Math.max(y, from)); };
  const changeCountry = (code) => { const next = { ...startFor(code), age: form.age, job: form.job }; setForm(next); setCity(next.city); setActive([]); };

  const num = (k, label, slider) => (
    <label>
      <span>{label}</span>
      <input type="number" name={k} value={form[k]} aria-invalid={bad.includes(k)} onChange={(e) => set(k, e.target.value)} />
      {slider && <input type="range" aria-label={label + " slider"} min={slider[0]} max={slider[1]} step={slider[2]} value={Number(form[k]) || 0} onChange={(e) => set(k, e.target.value)} />}
    </label>
  );
  const s = c.sample;
  const events = EVENTS.filter((e) => e[0] <= year).slice(-3).reverse();
  const eventText = (t) => {
    if (!t.startsWith("choice:")) return t;
    const ch = CHOICES.find((x) => x.id === t.slice(7)), o = ch.options[choices[ch.id]];
    return `${ch.title}. You chose: ${o[0].toLowerCase()}. ${o[1]}`;
  };
  const letter = `Dear me in 2026,\n\nI am writing from ${year}. I am ${row.age} now, still thinking about ${place}. ${row.income ? `I earn about ${money(row.income)} a month` : "My salary has stopped"}, spend about ${money(row.spend)}, and have ${row.mid >= 0 ? money(row.mid) + " put away" : "run out of savings"}, counted in the money you know.\n\n${result.freeAge ? (row.age >= result.freeAge ? `Since I was ${result.freeAge}, work has been a choice.` : `At ${result.freeAge}, work should become a choice.`) : "Work has not become optional yet, and I wish you had started earlier."} ${chance >= 50 ? `The goal of ${money(plan.goal)} looked within reach: ${chance} in 100 paths got there.` : `Only ${chance} in 100 paths reached ${money(plan.goal)} by age ${plan.goalAge}. ${levers.find((l) => !l.on && l.wealth > 0) ? `Of everything you could try, "${levers.find((l) => !l.on && l.wealth > 0).title.toLowerCase()}" adds the most.` : ""}`}\n\nThis is only one of many roads. You can still change it.\n\nYou, later`;

  const card = () => {
    const cv = document.createElement("canvas"), x = cv.getContext("2d");
    cv.width = 1200; cv.height = 630;
    x.fillStyle = "#080d18"; x.fillRect(0, 0, 1200, 630);
    x.drawImage(document.getElementById("globe"), 720, 60, 500, 500);
    const text = (t, y, size, color, weight = 400) => { x.fillStyle = color; x.font = `${weight} ${size}px system-ui`; x.fillText(t, 70, y); };
    text("WORLDLINE", 90, 26, "#7fb0ff", 700); text(`My ${year}`, 180, 72, "#fff", 700); text(`Age ${row.age}, ${place}`, 235, 32, "#b7c3d9");
    text("Net worth, middle case", 320, 24, "#8796b0"); text(money(row.mid), 385, 62, "#fff", 700);
    text(result.freeAge ? `Work becomes optional at ${result.freeAge}` : "Not financially free by 2050", 460, 30, "#ffbe5a", 600);
    text("A scenario in today's money, not a prediction or financial advice.", 565, 20, "#8796b0");
    const a = document.createElement("a");
    a.download = `worldline-${year}.png`; a.href = cv.toDataURL("image/png"); a.click();
  };

  return (
    <main onInputCapture={() => (touched.current = true)} onClickCapture={() => (touched.current = true)}>
        <section className="intro">
          <h1>Your finances in that future</h1>
          <p>Sample details are filled in. Change them to yours. Your money details never leave your browser.</p>
          {/* Scroll smoothly for these in-page jumps only; a site-wide rule would also slow tab changes. */}
          <nav className="jump" aria-label="On this page">{[["you", "You"], ["money", "Money"], ["improve", "Do better"], ["decisions", "World choices"], ["futures", "Best and worst case"], ["life", "Your life"], ["city", "Your city"]].map(([id, t]) => <a key={id} href={"#" + id} onClick={(e) => { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: "smooth" }); }}>{t}</a>)}</nav>
        </section>

        {/* The answer first, in plain words, before any form or chart. */}
        <div className="panel answer" aria-live="polite">
          <h2>Your result in short</h2>
          <p>
            {result.freeAge ? <>You could <b>stop working at age {result.freeAge}</b>.</> : <>With these numbers you <b>cannot stop working before 2050</b>.</>}{" "}
            In 2050 you may have about <b>{money(end.mid)}</b> in today's money. The chance of reaching your goal of {money(plan.goal)} by age {plan.goalAge} is <b>{chance} in 100</b>.
          </p>
          <ol><li>Change the details to yours.</li><li>Press Play under the Earth to move through the years.</li><li>Open “Do better” to see what helps most.</li></ol>
        </div>

        <section id="you" className="hero">
          <form className="panel" onSubmit={(e) => e.preventDefault()} noValidate>
            <h2>You, today</h2>
            {num("age", "Age", [16, 80, 1])}
            <label><span>Country</span><select name="country" value={form.country} onChange={(e) => changeCountry(e.target.value)}>{Object.entries(COUNTRIES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></label>
            <label><span>City</span><input name="city" value={form.city} onChange={(e) => set("city", e.target.value)} onBlur={() => form.city.trim() && setCity(form.city.trim())} onKeyDown={(e) => e.key === "Enter" && form.city.trim() && setCity(form.city.trim())} /></label>
            <label><span>Work</span><select name="job" value={form.job} onChange={(e) => set("job", e.target.value)}>{Object.entries(JOBS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></label>
            {num("savings", `Savings and investments (${c.cur})`, [0, s.savings * 10, s.savings / 20])}
            {num("income", "Monthly income", [0, s.income * 6, s.income / 50])}
            {num("spend", "Monthly spending", [0, s.spend * 6, s.spend / 50])}
            {num("goal", `Goal (${c.cur})`, [s.goal / 10, s.goal * 4, s.goal / 40])}
            {num("goalAge", "By age", [30, 90, 1])}
            {bad.length > 0 && <p className="error" role="alert">Check the highlighted values. Results show your last valid details.</p>}
          </form>

          <div className="world">
            <Globe year={year} home={home} />
            {/* The year player sits right under the Earth, next to the thing it animates. */}
            <div className="player">
              <button type="button" className="play" onClick={() => { if (year >= LAST) setYear(FIRST); setPlaying(!playing); }}>{playing ? "Pause" : "Play"}</button>
              <input type="range" min={FIRST} max={LAST} value={year} aria-label="Year" onChange={(e) => { setPlaying(false); setYear(+e.target.value); }} />
              <output>{year}</output>
              <p>Age {row.age} · <b>{money(row.mid)}</b></p>
            </div>
            <p className="dim centre">Drag to turn the Earth</p>
          </div>

          <aside className="panel" aria-live="polite">
            <h2>Your life in {year}</h2>
            <dl id="now">
              {[["Your age", row.age], ["Monthly income", row.income ? money(row.income) : "Retired"], ["Monthly spending", money(row.spend)], ["Net worth, middle case", money(row.mid)], [`Days above 35°C in ${place}`, hot !== undefined ? Math.round(hot) : climate.status === "loading" ? "Loading…" : "Unavailable"], ["Life expectancy at birth", `about ${Math.round(life)}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <h2>In the world</h2>
            <ul>{events.map(([y, status, t]) => <li key={y}><b>{y}</b><em className={status}>{status === "likely" ? "Likely" : "Speculative"}</em><p>{eventText(t)}</p></li>)}</ul>
            <button type="button" className="primary" onClick={card}>Download my future card</button>
          </aside>
        </section>

        <section id="money">
          <h2 className="title">Your money</h2>
          <p className="sub">In today's purchasing power. 1,000 simulated futures; the shaded area covers 8 in 10 of them. Click a chart to jump to that year.</p>
          <div className="stats">
            <Stat label="Money you could have in 2050" value={end.mid} format={money} note={`range ${money(end.low)} to ${money(end.high)}`} delta={delta("wealth")} />
            <Stat label="You could stop working at" value={result.freeAge} format={(v) => (v === null ? "Not by 2050" : "Age " + Math.round(v))} note={`when savings reach ${Math.round(100 / plan.withdraw)}× yearly spending`} delta={delta("free")} />
            <Stat label={`Chance of ${money(plan.goal)}`} value={chance} format={(v) => Math.round(v) + "%"} note={`by ${result.goalYear}, at age ${plan.age + result.goalYear - 2026}`} delta={delta("chance")} />
            <Stat label="Extra saving for a 50-50 chance" value={extra} format={(v) => (v === null ? "Saving is not enough" : v === 0 ? "On track" : money(v) + " / month")} note={extra === null ? "see the options below" : extra ? "extra saving from today" : "no extra saving needed"} />
          </div>
          <div className="panel"><Chart data={result.rows} year={year} onYear={setYear} format={money} label="Net worth by year" band={["low", "high"]} series={[{ key: "mid", label: "Net worth", color: "#3987e5" }]} /></div>
          <div className="two-up">
            <div className="panel"><h2>Income and spending, per month</h2><Chart data={result.rows} year={year} onYear={setYear} format={money} label="Monthly income and spending" series={[{ key: "income", label: "Income", color: "#3987e5" }, { key: "spend", label: "Spending", color: "#d95926" }]} /></div>
            <div className="panel"><h2>What you added and what you have</h2><Chart data={result.rows} year={year} onYear={setYear} format={money} label="Money put in compared with net worth" series={[{ key: "mid", label: "Net worth", color: "#3987e5" }, { key: "putIn", label: "Money put in", color: "#199e70" }]} /></div>
          </div>
          <div className="panel"><h2>Your milestones</h2>
            {marks.length ? <ol className="marks">{marks.map((m) => <li key={m.text}><button type="button" onClick={() => setYear(m.year)}><b>{m.year}</b><span>{m.text}</span><small>age {m.age}</small></button></li>)}</ol> : <p>No milestones reached before 2050 with these numbers.</p>}
          </div>
        </section>

        <section id="improve">
          <h2 className="title">How to get a better future</h2>
          <p className="sub">Best first. Switch options on to add them to your plan; every number on this page updates.</p>
          <div className="cards">
            {levers.filter((l) => l.on || l.wealth !== 0 || l.chance !== 0 || l.freeAge !== l.wasFree).map((l) => (
              <article key={l.id} className={l.on ? "on" : ""}>
                <h3>{l.title}</h3><p className="dim">{l.how}</p>
                <p className="gain">{l.wealth !== 0 ? <><b>{l.wealth > 0 ? "+" : "−"}{money(Math.abs(l.wealth))}</b> by 2050</> : <><b>{l.chance >= 0 ? "+" : "−"}{Math.abs(Math.round(l.chance * 100))} points</b> goal chance</>}</p>
                <p className="small">{l.wealth !== 0 ? `Goal chance ${l.chance >= 0 ? "+" : "−"}${Math.abs(Math.round(l.chance * 100))} points` : "Same money, more time"}{l.freeAge !== l.wasFree && l.freeAge ? ` · work optional at ${l.freeAge}${l.wasFree ? ` instead of ${l.wasFree}` : ""}` : ""}</p>
                <button type="button" aria-pressed={l.on} onClick={() => setActive((a) => (l.on ? a.filter((x) => x !== l.id) : [...a, l.id]))}>{l.on ? "In your plan" : "Add to my plan"}</button>
              </article>
            ))}
          </div>
          {active.length > 0 && <p className="planbar">Your plan includes: {LEVERS.filter((l) => active.includes(l.id)).map((l) => l.title.toLowerCase()).join(", ")}. <button type="button" onClick={() => setActive([])}>Clear plan</button></p>}
        </section>

        <section id="decisions">
          <h2 className="title">Four big choices the world will make</h2>
          <p className="sub">Pick an answer for each and see your numbers change. The years are assumptions, not forecasts.</p>
          <div className="cards">
            {CHOICES.map((ch) => (
              <article key={ch.id}>
                <span className="when">Around {ch.year}</span><h3>{ch.title}</h3><p className="dim">{ch.ask}</p>
                <div className="seg" role="group" aria-label={ch.ask}>{Object.entries(ch.options).map(([k, [t]]) => <button key={k} type="button" aria-pressed={choices[ch.id] === k} onClick={() => pickChoice(ch.id, k, ch.year)}>{t}</button>)}</div>
                <p>{ch.options[choices[ch.id]][1]}</p>
                <p className="fact"><strong>Today: </strong>{ch.now} <a href={ch.src[1]} target="_blank" rel="noopener noreferrer">{ch.src[0]}</a></p>
              </article>
            ))}
          </div>
        </section>

        <section id="futures">
          <h2 className="title">Best case, your case, worst case</h2>
          <p className="sub">The four questions above have two answers each, so there are 16 possible worlds. We ran your money through every one.</p>
          <Futures list={futures} current={choices} money={money} onPick={setChoices} />
        </section>

        <section id="life">
          <h2 className="title">Your life in weeks</h2>
          <p className="sub">Two years per row, up to an estimated life expectancy of {Math.round(life)}. Averages say nothing about any one person.</p>
          <div className="panel"><LifeWeeks age={plan.age} freeAge={result.freeAge} life={life} /></div>
          <h2 className="title">A letter from you in {year}</h2>
          <p className="sub">Written from your numbers. Move the year and it changes.</p>
          <Letter text={letter} />
        </section>

        <section id="city">
          <h2 className="title">How hot {place} gets</h2>
          <p className="sub">
            {climate.status === "ready" && `Days per year above 35°C (observed 2016–2025: about ${climate.seen}). One climate model (MRI-AGCM3.2-S), corrected to observed weather and smoothed. Open-Meteo, CC BY 4.0.`}
            {climate.status === "loading" && "Loading observed weather and the climate projection…"}
            {climate.status === "missing" && `No city called “${city}” found in ${c.name}.`}
            {climate.status === "offline" && "Climate data is not reachable right now. Everything else still works."}
          </p>
          {climate.years && <div className="panel"><Chart data={climate.years} year={year} onYear={setYear} format={(v) => String(Math.round(v))} label="Hot days per year" series={[{ key: "days", label: "Hot days", color: "#d95926" }]} /></div>}
        </section>

        <section>
          <details>
            <summary>Year by year</summary>
            <div className="scroll"><table><thead><tr><th>Year</th><th>Age</th><th>Monthly income</th><th>Monthly spending</th><th>Net worth</th><th>Low</th><th>High</th></tr></thead>
              <tbody>{result.rows.map((r) => <tr key={r.year}><td>{r.year}</td><td>{r.age}</td><td>{money(r.income)}</td><td>{money(r.spend)}</td><td>{money(r.mid)}</td><td>{money(r.low)}</td><td>{money(r.high)}</td></tr>)}</tbody></table></div>
          </details>
          <details>
            <summary>Change the assumptions</summary>
            <div className="assume">
              {num("inflation", `Inflation % a year${world.inflation !== undefined ? ` (World Bank, ${world.years}-year average)` : " (built-in estimate)"}`)}
              {num("ret", "Investment return %, before inflation")}
              {num("growth", "Pay rise above inflation %")}
              {num("vol", "Return swings %")}
              {num("withdraw", "Safe withdrawal %")}
            </div>
          </details>
          <details>
            <summary>How this works, and what it cannot do</summary>
            <p>No one can predict your future. This runs your numbers through 1,000 possible sequences of good and bad investment years and job shocks, under the choices you pick.</p>
            <p>The size of each effect (how often AI disrupts a job, how much pay falls, what each improvement changes, the extra years of life) and the exposure score for each kind of work are our own assumptions, not research findings. Tax, pensions, property, inheritance, health costs and family changes are not included.</p>
            <p>Your city name and country are sent to Open-Meteo and the World Bank. Your age, income and savings are never sent. Open-Meteo's free service is for non-commercial use.</p>
            <p><strong>This is not financial advice.</strong></p>
          </details>
        </section>
    </main>
  );
}
