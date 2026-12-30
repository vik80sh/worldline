"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CATS, EVENTS, ranking } from "../lib/world.mjs";
import Globe from "./Globe.js";
import Ranking from "./Ranking.js";
import Timeline from "./Timeline.js";

const STOPS = [2030, 2040, 2050, 2060, 2070, 2075];

export default function World() {
  const [year, setYear] = useState(2030);
  const [cat, setCat] = useState("");
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const next = STOPS[STOPS.indexOf(year) + 1];
    if (!next) return setPlaying(false);
    const id = setTimeout(() => setYear(next), 2200);
    return () => clearTimeout(id);
  }, [playing, year]);

  const top = ranking(year);
  const since = STOPS[STOPS.indexOf(year) - 1] ?? 2026;
  const headline = EVENTS.filter((e) => e.year > since && e.year <= year);
  const list = EVENTS.filter((e) => !cat || e.cat === cat);
  return (
    <main>
      <section className="intro">
        <h1>Where is the world heading?</h1>
        <p>Economies, space, AI and India from 2027 onwards. Pick a year. Every item says whether it is scheduled, a target, a forecast or our own guess.</p>
      </section>
      <section className="hero">
        <div className="panel">
          <h2>Biggest economies, {year}</h2>
          <Ranking rows={top} />
          <p className="small">Goldman Sachs projection, 2021 US dollars. <Link href="/economy">Compare countries</Link></p>
        </div>
        <div className="world">
          <Globe year={Math.min(year, 2050)} />
          <div className="stops" role="group" aria-label="Year">
            <button type="button" onClick={() => { if (year === 2075) setYear(2030); setPlaying(!playing); }}>{playing ? "Pause" : "Play"}</button>
            {STOPS.map((y) => <button key={y} type="button" aria-pressed={year === y} onClick={() => { setPlaying(false); setYear(y); }}>{y}</button>)}
          </div>
        </div>
        <aside className="panel" aria-live="polite">
          <h2>{since + 1} to {year}</h2>
          <ul className="heads">{headline.map((e) => <li key={e.title}><b>{e.year}</b> {e.title}</li>)}</ul>
        </aside>
      </section>
      <section>
        <h2 className="title">The road ahead</h2>
        <div className="seg" role="group" aria-label="Topic">
          {[["", "Everything"], ...Object.entries(CATS)].map(([k, t]) => <button key={k} type="button" aria-pressed={cat === k} onClick={() => setCat(k)}>{t}</button>)}
        </div>
        <Timeline events={list} />
      </section>
      <p className="small">Targets often slip and forecasts are often wrong. Sources were checked in late December 2026.</p>
    </main>
  );
}
