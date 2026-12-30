"use client";
import { useEffect, useRef, useState } from "react";
import { CHOICES } from "../lib/data.mjs";

// Each square is one week of a life.
export function LifeWeeks({ age, freeAge, life }) {
  const ref = useRef(null);
  const total = Math.round(Math.max(life, age + 1));
  useEffect(() => {
    const c = ref.current;
    const draw = () => {
      const w = c.clientWidth, cell = w / 104, rows = Math.ceil(total / 2), dpr = devicePixelRatio || 1;
      c.width = w * dpr; c.height = rows * cell * dpr; c.style.height = rows * cell + "px";
      const x = c.getContext("2d");
      x.scale(dpr, dpr);
      for (let year = 0; year < total; year++) {
        x.fillStyle = year < age ? "#4b5a78" : freeAge && year >= freeAge ? "#ffbe5a" : "#3987e5";
        for (let week = 0; week < 52; week++) x.fillRect(((year % 2) * 52 + week) * cell, Math.floor(year / 2) * cell, cell * 0.72, cell * 0.72);
      }
    };
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    return () => ro.disconnect();
  }, [age, freeAge, total]);
  const weeks = (years) => Math.max(0, Math.round(years * 52)).toLocaleString("en-US");
  return (
    <>
      <p className="legend">
        <span><i style={{ background: "#4b5a78" }} />Lived: {weeks(age)} weeks</span>
        <span><i style={{ background: "#3987e5" }} />Working ahead: {weeks((freeAge ? Math.min(freeAge, total) : total) - age)}</span>
        <span><i style={{ background: "#ffbe5a" }} />Work optional: {freeAge ? weeks(total - freeAge) : "not reached by 2050"}</span>
      </p>
      <canvas ref={ref} className="weeks" role="img" aria-label={`${total} years of life shown as weeks. Two years per row.`} />
    </>
  );
}

// Written from the computed numbers with fixed sentence templates, so it cannot invent figures.
export function Letter({ text }) {
  const [n, setN] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(text.length);
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 4)), 16);
    return () => clearInterval(id);
  }, [text, open]);
  return (
    <div className="panel letter">
      {open ? <p>{text.slice(0, n)}</p> : <button type="button" className="primary" onClick={() => setOpen(true)}>Open the letter</button>}
    </div>
  );
}

export function Futures({ list, current, money, onPick }) {
  const max = Math.max(...list.map((f) => f.mid), 1);
  const same = (a) => CHOICES.every((c) => a[c.id] === current[c.id]);
  const words = (f) => CHOICES.map((c) => [c.ask, c.options[f.choices[c.id]][0]]);
  // The list arrives sorted, richest first.
  const picks = [["Best for your money", list[0], "best"], ["The world you picked", list.find((f) => same(f.choices)), "mine"], ["Worst for your money", list.at(-1), "worst"]];
  // How much each question changes the result on average: the gap between its two answers.
  const impact = CHOICES.map((c) => {
    const avg = (k) => { const some = list.filter((f) => f.choices[c.id] === k); return some.reduce((t, f) => t + f.mid, 0) / some.length; };
    const [x, y] = Object.keys(c.options), gap = avg(x) - avg(y);
    return { title: c.title, better: c.options[gap >= 0 ? x : y][0], gap: Math.abs(gap) };
  }).sort((a, b) => b.gap - a.gap);
  return (
    <>
      <div className="cards worlds">
        {picks.map(([title, f, tone]) => (
          <article key={tone} className={tone}>
            <h2>{title}</h2>
            <p className="big">{money(f.mid)}</p>
            <p className="dim">in 2050 · {f.freeAge ? `work optional at ${f.freeAge}` : "work not optional by 2050"}</p>
            <dl>{words(f).map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
            {tone !== "mine" && <button type="button" onClick={() => onPick(f.choices)}>Show this world on the page</button>}
          </article>
        ))}
      </div>
      <div className="panel">
        <h2>Which world change matters most to you</h2>
        <ul className="bars">{impact.map((i) => <li key={i.title}><span>{i.title}<br /><small>Better for you: {i.better}</small></span><div><i className="up" style={{ width: `${(i.gap / (impact[0].gap || 1)) * 100}%` }} /></div><b>{money(i.gap)}</b></li>)}</ul>
      </div>
      <details>
        <summary>See all 16 combinations</summary>
        <div className="scroll">
          <table className="futures">
            <thead><tr>{CHOICES.map((c) => <th key={c.id}>{c.ask}</th>)}<th>Net worth 2050</th><th>Work optional</th></tr></thead>
            <tbody>
              {list.map((f) => (
                <tr key={Object.values(f.choices).join()} className={same(f.choices) ? "current" : ""}>
                  {CHOICES.map((c) => <td key={c.id}>{c.options[f.choices[c.id]][0]}</td>)}
                  <td><button type="button" onClick={() => onPick(f.choices)} title="Use this future"><i style={{ width: `${Math.max(2, (f.mid / max) * 100)}%` }} /><span>{money(f.mid)}</span></button></td>
                  <td>{f.freeAge ? "Age " + f.freeAge : "Not by 2050"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
