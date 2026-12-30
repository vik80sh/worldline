"use client";
import { useEffect, useRef } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/land-110m.json";

const HUBS = [[77.6, 12.97], [72.9, 19.1], [55.3, 25.2], [103.8, 1.35], [-74, 40.7], [-122.4, 37.8], [-0.1, 51.5], [13.4, 52.5], [139.7, 35.7], [121.5, 31.2], [151.2, -33.9], [-46.6, -23.5], [3.4, 6.5], [-99.1, 19.4], [37.6, -1.3]];
const land = feature(world, world.objects.land);

// Lines and dots appear as the year advances; they illustrate the scenario, not real routes.
export default function Globe({ year, home }) {
  const ref = useRef(null), live = useRef({ year, home, rotate: [-70, -18] });
  live.current.year = year;
  useEffect(() => {
    live.current.home = home;
    if (home) live.current.rotate = [-home.lon, -home.lat * 0.6];
  }, [home?.name, home?.lon, home?.lat]);

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    const projection = geoOrthographic().clipAngle(90).precision(0.5), path = geoPath(projection, ctx), graticule = geoGraticule10();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0, drag = null, frame;
    const draw = (t) => {
      const s = live.current;
      if (canvas.clientWidth !== size) {
        size = canvas.clientWidth;
        const dpr = devicePixelRatio || 1;
        canvas.width = canvas.height = size * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        projection.translate([size / 2, size / 2]).scale(size * 0.44);
      }
      if (!drag && !still) s.rotate = [s.rotate[0] + 0.05, s.rotate[1]];
      projection.rotate(s.rotate);
      const c = size / 2, R = size * 0.44, seen = (pt) => geoDistance(pt, [-s.rotate[0], -s.rotate[1]]) < Math.PI / 2;
      ctx.clearRect(0, 0, size, size);
      const glow = ctx.createRadialGradient(c, c, R * 0.95, c, c, R * 1.13);
      glow.addColorStop(0, "rgba(57,135,229,.45)"); glow.addColorStop(1, "rgba(57,135,229,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(c, c, R * 1.13, 0, 7); ctx.fill();
      const sea = ctx.createRadialGradient(c - R * 0.4, c - R * 0.4, R * 0.1, c, c, R);
      sea.addColorStop(0, "#13294a"); sea.addColorStop(1, "#070d19");
      ctx.fillStyle = sea; ctx.beginPath(); path({ type: "Sphere" }); ctx.fill();
      ctx.strokeStyle = "rgba(150,180,230,.09)"; ctx.lineWidth = 1; ctx.beginPath(); path(graticule); ctx.stroke();
      ctx.fillStyle = "#24344f"; ctx.strokeStyle = "#4a6595"; ctx.beginPath(); path(land); ctx.fill(); ctx.stroke();
      const links = Math.min(HUBS.length - 1, Math.floor((s.year - 2026) * 0.7));
      ctx.setLineDash([3, 9]); ctx.lineDashOffset = still ? 0 : -t / 60; ctx.lineWidth = 1.4; ctx.strokeStyle = "rgba(110,170,255,.75)";
      for (let i = 0; i < links; i++) { ctx.beginPath(); path({ type: "LineString", coordinates: [HUBS[i], HUBS[(i * 4 + 5) % HUBS.length]] }); ctx.stroke(); }
      ctx.setLineDash([]);
      HUBS.slice(0, 3 + links).forEach((h) => {
        if (!seen(h)) return;
        const [x, y] = projection(h);
        ctx.fillStyle = "#cfe1ff"; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
        if (s.year >= 2035) { ctx.strokeStyle = "rgba(207,225,255,.35)"; ctx.beginPath(); ctx.arc(x, y, 6 + (still ? 0 : Math.sin(t / 500 + x) * 2), 0, 7); ctx.stroke(); }
      });
      if (s.home && seen([s.home.lon, s.home.lat])) {
        const [x, y] = projection([s.home.lon, s.home.lat]), pulse = still ? 10 : 6 + ((t / 90) % 14);
        ctx.strokeStyle = `rgba(255,190,90,${still ? 0.8 : 1 - (pulse - 6) / 14})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, pulse, 0, 7); ctx.stroke();
        ctx.fillStyle = "#ffbe5a"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
        ctx.font = "600 12px system-ui"; ctx.fillStyle = "#fff"; ctx.fillText(s.home.name, x + 10, y - 8);
      }
      frame = requestAnimationFrame(draw);
    };
    const down = (e) => { drag = [e.clientX, e.clientY, live.current.rotate]; canvas.setPointerCapture(e.pointerId); };
    const move = (e) => { if (drag) live.current.rotate = [drag[2][0] + (e.clientX - drag[0]) * 0.3, Math.max(-70, Math.min(70, drag[2][1] - (e.clientY - drag[1]) * 0.3))]; };
    const up = () => (drag = null);
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up);
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); };
  }, []);
  return <canvas ref={ref} id="globe" role="img" aria-label="Rotating globe showing your city. Drag to turn it." />;
}
