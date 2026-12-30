"use client";
import { useState } from "react";
import { leaning, QUESTIONS, SCENARIOS } from "../lib/ai.mjs";
import { WEF_SRC } from "../lib/jobs.mjs";

const SHARE_YEARS = [2025, 2030, 2035, 2040, 2050];

export default function AiPage() {
  const [key, setKey] = useState("partner");
  const [answers, setAnswers] = useState({ control: true, safety: true, share: false, jobs: false });
  const s = SCENARIOS[key], lean = leaning(answers);
  return (
    <main>
      <section className="intro">
        <h1>If AI takes over the world, what is left for us?</h1>
        <p>Four imagined versions of 2050, from hopeful to frightening.</p>
        <p className="note"><strong>This is not realistic prediction.</strong> These are stories to think with. Nobody knows which, if any, will happen.</p>
      </section>

      <div className="scen" role="group" aria-label="Scenario">
        {Object.entries(SCENARIOS).map(([k, v]) => <button key={k} type="button" className={k} aria-pressed={key === k} onClick={() => setKey(k)}><b>{v.name}</b><span>{v.line}</span></button>)}
      </div>

      <div className="two-up">
        <div className="panel">
          <h2>How it unfolds</h2>
          <ol className="steps">{s.steps.map(([y, t]) => <li key={y}><b>{y}</b><p>{t}</p></li>)}</ol>
        </div>
        <div className="panel">
          <h2>Work still done mainly by people alone</h2>
          <ul className="bars">{SHARE_YEARS.map((y, i) => <li key={y}><span>{y}</span><div><i className="up" style={{ width: `${s.humanShare[i]}%` }} /></div><b>{s.humanShare[i]}%</b></li>)}</ul>
          <p className="small">2025 (47%) and the near three-way split by 2030 (people, machines, both) follow the <a href={WEF_SRC} target="_blank" rel="noopener noreferrer">World Economic Forum survey</a>. Scenario differences and every later year are imagined.</p>
          <h2>A day in 2050</h2>
          <p className="story">{s.day}</p>
        </div>
      </div>

      <h2 className="title">The human role in this world</h2>
      <div className="cards">{s.role.map((r) => <article key={r}><h3>{r}</h3></article>)}</div>

      <h2 className="title">Which way are we heading? You judge</h2>
      <p className="sub">A thought game with a simple rule, not a measurement.</p>
      <div className="panel quiz">
        {QUESTIONS.map(([id, q]) => (
          <div key={id} className="q">
            <span>{q}</span>
            <div role="group" aria-label={q}>{[["Yes", true], ["No", false]].map(([t, v]) => <button key={t} type="button" aria-pressed={answers[id] === v} onClick={() => setAnswers({ ...answers, [id]: v })}>{t}</button>)}</div>
          </div>
        ))}
        <p className="verdict" aria-live="polite">Your answers point to <button type="button" className="linklike" onClick={() => { setKey(lean); scrollTo({ top: 0, behavior: "smooth" }); }}>{SCENARIOS[lean].name}</button>. {SCENARIOS[lean].line}</p>
      </div>
    </main>
  );
}
