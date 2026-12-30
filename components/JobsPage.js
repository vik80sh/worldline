"use client";
import { useState } from "react";
import { DECLINING, ERAS, FAMILIES, familyRanking, GROWING, WEF_SRC, YEARS } from "../lib/jobs.mjs";
import Chart from "./Chart.js";

const COLORS = ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181"];

function Bars({ rows, tone }) {
  const max = 113;
  return (
    <ul className="bars">
      {rows.map(([name, v]) => (
        <li key={name}><span>{name}</span><div><i className={tone} style={{ width: `${(Math.abs(v) / max) * 100}%` }} /></div><b>{v > 0 ? "+" : "−"}{Math.abs(v)}%</b></li>
      ))}
    </ul>
  );
}

export default function JobsPage() {
  const [year, setYear] = useState(2035);
  const [picked, setPicked] = useState(["Care and health", "AI, data and security", "Driving and delivery", "Clerical and data entry"]);
  const toggle = (n) => setPicked((p) => (p.includes(n) ? (p.length > 1 ? p.filter((x) => x !== n) : p) : p.length < 5 ? [...p, n] : p));
  const data = YEARS.map((y, i) => ({ year: y, ...Object.fromEntries(picked.map((n) => [n, FAMILIES[n][i]])) }));
  const rank = familyRanking(year), top = Math.max(...rank.map((r) => r.value));
  const era = ERAS[year];
  return (
    <main>
      <section className="intro">
        <h1>Which work will matter, and when?</h1>
        <p>First what employers expect by 2030, then our imagined picture up to 2050.</p>
      </section>

      <h2 className="title">To 2030: what employers expect</h2>
      <p className="sub">Forecast. World Economic Forum, <a href={WEF_SRC} target="_blank" rel="noopener noreferrer">Future of Jobs Report 2025</a>: 170 million jobs created and 92 million displaced worldwide, a net gain of 78 million.</p>
      <div className="two-up">
        <div className="panel"><h2>Fastest growing, 2025 to 2030</h2><Bars rows={GROWING} tone="up" /></div>
        <div className="panel"><h2>Fastest declining, 2025 to 2030</h2><Bars rows={DECLINING} tone="down" /></div>
      </div>

      <h2 className="title">To 2050: how demand could move</h2>
      <p className="note">Imagined, not research. An index where 2027 is 100, to show a possible direction. Do not plan a career on these numbers alone.</p>
      <div className="chips-row" role="group" aria-label="Job families, up to five">
        {Object.keys(FAMILIES).map((n) => <button key={n} type="button" aria-pressed={picked.includes(n)} onClick={() => toggle(n)}>{n}</button>)}
      </div>
      <div className="panel"><Chart data={data} year={year} onYear={setYear} format={(v) => String(Math.round(v))} label="Imagined demand for job families to 2050" series={picked.map((n, i) => ({ key: n, label: n, color: COLORS[i] }))} /></div>

      <div className="chips-row" role="group" aria-label="Year">{YEARS.map((y) => <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}</div>
      <div className="two-up">
        <div className="panel">
          <h2>Demand in {year}</h2>
          <ul className="bars">{rank.map((r) => <li key={r.name}><span>{r.name}</span><div><i className={r.value >= 100 ? "up" : "down"} style={{ width: `${(r.value / top) * 100}%` }} /></div><b>{r.value}</b></li>)}</ul>
        </div>
        <div className="panel eras">
          <h2>Work around {year}</h2>
          {[["In demand", era.rise, "up"], ["Fading", era.fade, "down"], ["New kinds of work", era.fresh, "new"]].map(([t, list, c]) => (
            <div key={t}><h3>{t}</h3><ul className="tags">{list.map((x) => <li key={x} className={c}>{x}</li>)}</ul></div>
          ))}
        </div>
      </div>
    </main>
  );
}
