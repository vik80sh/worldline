// The IMF service refuses browser requests, so its forecasts are saved to a file by this script.
import { writeFileSync } from "node:fs";
import { IMF_CODES } from "../lib/world.mjs";

const res = await fetch("https://www.imf.org/external/datamapper/api/v1/NGDPD", { signal: AbortSignal.timeout(30000) });
if (!res.ok) throw new Error("IMF returned HTTP " + res.status);
const all = (await res.json()).values.NGDPD;
const values = Object.fromEntries(Object.keys(IMF_CODES).map((c) => [c, Object.fromEntries(Object.entries(all[c]).filter(([y]) => y >= "2026"))]));
for (const out of process.argv.slice(2)) writeFileSync(out, JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), values }));
console.log("IMF forecasts saved");
