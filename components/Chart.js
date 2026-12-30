"use client";
import { useEffect, useRef, useState } from "react";

// series: [{ key, label, color }]. band: optional [lowKey, highKey] shaded in the first series colour.
export default function Chart({ data, series, band, format, year, onYear, label }) {
  const box = useRef(null);
  const [w, setW] = useState(800);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(220, e.contentRect.width)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const narrow = w < 460;
  const H = narrow ? 230 : 270, L = narrow ? 58 : 72, R = 18, T = 10, B = 26;
  // Fewer year labels on small screens so they never overlap.
  const every = narrow ? (data.at(-1).year - data[0].year > 40 ? 20 : 10) : 5;
  const keys = [...series.map((s) => s.key), ...(band || [])];
  const all = data.flatMap((d) => keys.map((k) => d[k]));
  const min = Math.min(0, ...all), max = Math.max(...all, min + 1);
  const x = (i) => L + (i / (data.length - 1)) * (w - L - R);
  const y = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const line = (k) => data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d[k])}`).join("");
  const index = hover ?? Math.max(0, data.findIndex((d) => d.year === year));
  const at = data[index];
  const pick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (data.length - 1))));
  };
  return (
    <div ref={box} className="chart">
      <p className="tip">
        <b>{at.year}</b>
        {series.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.label} {format(at[s.key])}</span>)}
        {band && <span className="dim">range {format(at[band[0]])} to {format(at[band[1]])}</span>}
      </p>
      <svg width={w} height={H} role="img" aria-label={label} onPointerMove={(e) => setHover(pick(e))} onPointerLeave={() => setHover(null)} onClick={(e) => onYear?.(data[pick(e)].year)}>
        {[0, 1, 2, 3, 4].map((k) => { const v = min + ((max - min) * k) / 4; return (<g key={k}><line x1={L} x2={w - R} y1={y(v)} y2={y(v)} className="grid" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{format(v)}</text></g>); })}
        {data.map((d, i) => d.year % every === 0 && <text key={d.year} x={x(i)} y={H - 6} textAnchor="middle">{d.year}</text>)}
        {band && <path className="band" style={{ fill: series[0].color }} d={line(band[1]) + data.map((d, i) => `L${x(i)},${y(d[band[0]])}`).reverse().join("") + "Z"} />}
        {series.map((s) => <path key={s.key} className="line" style={{ stroke: s.color }} d={line(s.key)} />)}
        <line className="cross" x1={x(index)} x2={x(index)} y1={T} y2={H - B} />
        {series.map((s) => <circle key={s.key} className="dot" cx={x(index)} cy={y(at[s.key])} r="4.5" style={{ fill: s.color }} />)}
      </svg>
    </div>
  );
}
