"use client";
import { useEffect, useRef, useState } from "react";
import { hotDays, FIRST } from "../lib/model.mjs";

// Numbers glide to their new value, so a change is visible without the page jumping.
export function useTween(value, ms = 450) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = value; setShown(value); return; }
    const start = performance.now(), a = from.current;
    let frame = requestAnimationFrame(function step(now) {
      const k = Math.min(1, (now - start) / ms), v = a + (value - a) * (1 - (1 - k) ** 3);
      from.current = v; setShown(v);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return shown;
}

async function getJson(url, signal) {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

export function useCountryData(code) {
  const [data, setData] = useState({});
  useEffect(() => {
    const ctl = new AbortController();
    setData({});
    // A date range is used because the API's "mrv" responses can arrive without the header browsers require.
    const get = (ind, q) => getJson(`https://api.worldbank.org/v2/country/${code}/indicator/${ind}?format=json&${q}`, ctl.signal);
    Promise.all([get("FP.CPI.TOTL.ZG", "date=2016:2025"), get("SP.DYN.LE00.IN", "mrnev=1")]).then(([inf, life]) => {
      const v = inf[1].map((d) => d.value).filter((x) => x !== null);
      setData({ inflation: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1), years: v.length, life: life[1][0].value });
    }).catch(() => !ctl.signal.aborted && setData({ failed: true }));
    return () => ctl.abort();
  }, [code]);
  return data;
}

export function useClimate(city, country) {
  const [state, setState] = useState({ status: "loading" });
  useEffect(() => {
    const ctl = new AbortController();
    setState({ status: "loading" });
    (async () => {
      const geo = await getJson(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}&countryCode=${country}`, ctl.signal);
      if (!geo.results) return setState({ status: "missing" });
      const g = geo.results[0], home = { name: g.name, lon: g.longitude, lat: g.latitude };
      setState({ status: "loading", home });
      const where = `latitude=${g.latitude}&longitude=${g.longitude}&daily=temperature_2m_max`;
      const [obs, model] = await Promise.all([
        getJson(`https://archive-api.open-meteo.com/v1/archive?${where}&start_date=2016-01-01&end_date=2025-12-31`, ctl.signal),
        getJson(`https://climate-api.open-meteo.com/v1/climate?${where}&start_date=2016-01-01&end_date=2050-12-31&models=MRI_AGCM3_2_S`, ctl.signal),
      ]);
      setState({ status: "ready", home, years: hotDays(obs.daily, model.daily).filter((d) => d.year >= FIRST), seen: Math.round(obs.daily.temperature_2m_max.filter((t) => t > 35).length / 10) });
    })().catch(() => !ctl.signal.aborted && setState((s) => ({ status: "offline", home: s.home })));
    return () => ctl.abort();
  }, [city, country]);
  return state;
}
