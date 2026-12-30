"use client";
import { useEffect, useState } from "react";
import { GDP, GDP_YEARS, imfRanking, ranking } from "../lib/world.mjs";
import Chart from "./Chart.js";
import Ranking from "./Ranking.js";

const COLORS = ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181"];
const DEFAULT = ["United States", "China", "India"];

export default function Economy() {
  const [picked, setPicked] = useState(DEFAULT);
  const [year, setYear] = useState(2050);
  const [imf, setImf] = useState({ status: "loading" });
  const [imfYear, setImfYear] = useState("2027");
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/data/imf.json`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setImf({ status: "ready", ...j }))
      .catch(() => setImf({ status: "offline" }));
  }, []);

  // 2075 is left off the line chart because it would distort the even ten-year spacing.
  const data = GDP_YEARS.slice(0, -1).map((y, i) => ({ year: y, ...Object.fromEntries(picked.map((n) => [n, GDP[n][i]])) }));
  const colorOf = (n) => COLORS[picked.indexOf(n)];
  const toggle = (n) => setPicked((p) => (p.includes(n) ? (p.length > 1 ? p.filter((x) => x !== n) : p) : p.length < 5 ? [...p, n] : p));
  return (
    <main>
      <section className="intro">
        <h1>Who will be the superpower?</h1>
        <p>Economic size is one part of power. In this projection China passes the United States around 2035, India is third by 2050 and second by 2075.</p>
      </section>
      <div className="seg" role="group" aria-label="Countries, up to five">
        {Object.keys(GDP).map((n) => <button key={n} type="button" aria-pressed={picked.includes(n)} onClick={() => toggle(n)}>{n}</button>)}
      </div>
      <p className="small">Choose up to five countries.</p>
      <div className="panel"><Chart data={data} year={year} onYear={setYear} format={(v) => "$" + v.toFixed(1) + "T"} label="Real GDP by country, 2000 to 2070" series={picked.map((n) => ({ key: n, label: n, color: colorOf(n) }))} /></div>
      <div className="two-up">
        <div className="panel">
          <h2>Ranking in {year}</h2>
          <div className="seg">{GDP_YEARS.filter((y) => y >= 2030).map((y) => <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}</div>
          <Ranking rows={ranking(year)} limit={10} />
          <p className="small">Goldman Sachs, The Path to 2075 (2022). Real GDP, 2021 US dollars, selected countries.</p>
        </div>
        <div className="panel">
          <h2>Nearer term: IMF forecast</h2>
          {imf.status === "loading" && <p>Loading the IMF forecast…</p>}
          {imf.status === "offline" && <p>The saved IMF forecast could not be read.</p>}
          {imf.status === "ready" && (<>
            <div className="seg">{["2026", "2027", "2028", "2029", "2030", "2031"].map((y) => <button key={y} type="button" aria-pressed={imfYear === y} onClick={() => setImfYear(y)}>{y}</button>)}</div>
            <Ranking rows={imfRanking(imf.values, imfYear)} limit={10} />
            <p className="small">IMF DataMapper, World Economic Outlook, saved {imf.fetched}. Current US dollars, so not directly comparable with the figures on the left.</p>
          </>)}
        </div>
      </div>
    </main>
  );
}
