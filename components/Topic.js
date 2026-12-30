"use client";
import { useState } from "react";
import { EVENTS } from "../lib/world.mjs";
import Timeline from "./Timeline.js";

const PAGES = {
  space: {
    title: "Moon, Mars and the machines", text: "What governments and companies, including Elon Musk's, say they will do next.",
    filters: { All: (e) => ["space", "tech", "energy"].includes(e.cat), "Moon and Mars": (e) => e.cat === "space", "Elon Musk": (e) => e.who.includes("Musk"), "AI and robots": (e) => e.cat === "tech", Fusion: (e) => e.cat === "energy" },
    cards: [["Mars", "No crewed flight has a date. Musk's latest estimate for an uncrewed landing is about 2031 to 2032."], ["Moon", "The US aims to land astronauts in 2028. India's goal is 2040."], ["Robots", "Tesla targets mass production of its humanoid robot around late 2027."]],
  },
  india: {
    title: "India: the road to 2047 and beyond", text: "Census, bullet train, astronauts, a space station, an Olympic bid and the economy.",
    filters: { All: (e) => e.india, Economy: (e) => e.india && e.cat === "economy", Space: (e) => e.india && e.cat === "space", "Society and infrastructure": (e) => e.india && ["society", "tech", "energy"].includes(e.cat) },
    cards: [["Economy", "$2.8T in 2020, $6.6T in 2030, $22.2T in 2050 in the Goldman Sachs projection (2021 dollars)."], ["Space", "Crewed flight targeted for 2028, own station by 2035, Moon by 2040."], ["2047", "The government's goal is a developed India by the centenary of independence."]],
  },
};

export default function Topic({ page }) {
  const p = PAGES[page];
  const [filter, setFilter] = useState("All");
  return (
    <main>
      <section className="intro"><h1>{p.title}</h1><p>{p.text}</p></section>
      <div className="cards">{p.cards.map(([t, x]) => <article key={t}><h3>{t}</h3><p>{x}</p></article>)}</div>
      <h2 className="title">Timeline</h2>
      <div className="seg" role="group" aria-label="Filter">{Object.keys(p.filters).map((f) => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div>
      <Timeline events={EVENTS.filter(p.filters[filter])} />
    </main>
  );
}
