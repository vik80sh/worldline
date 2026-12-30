"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const TABS = [["/", "World"], ["/economy", "Economies"], ["/jobs", "Jobs"], ["/ai", "AI future"], ["/space", "Space and tech"], ["/india", "India"], ["/finance", "My finance"]];
export default function Nav() {
  // Exported pages end in a slash; drop it so the current tab matches.
  const path = usePathname().replace(/(.)\/$/, "$1");
  const row = useRef(null);
  // On a phone the tabs scroll sideways, so bring the current one into view without moving the page.
  useEffect(() => {
    const nav = row.current, on = nav.querySelector("[aria-current]");
    if (on) nav.scrollLeft = on.offsetLeft - nav.clientWidth / 2 + on.clientWidth / 2;
  }, [path]);
  return (
    <header className="top">
      <Link href="/" className="logo">WORLDLINE</Link>
      <nav aria-label="Sections" ref={row}>{TABS.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}</nav>
    </header>
  );
}
