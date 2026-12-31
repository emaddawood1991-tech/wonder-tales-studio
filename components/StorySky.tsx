"use client";

import { useEffect } from "react";
import { setStill, useStill } from "./motion";

// Fixed, evenly scattered positions so server and browser draw the same sky.
const STARS = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 61.8) % 100, top: (i * 37.3 + 7) % 92, size: 8 + ((i * 7) % 5) * 3,
  delay: (i % 9) * -0.7, gold: i % 3 !== 0,
}));
const CLOUDS = [
  { top: 9, width: 17, seconds: 95, delay: -10, opacity: 0.85 },
  { top: 34, width: 11, seconds: 130, delay: -70, opacity: 0.6 },
  { top: 66, width: 21, seconds: 160, delay: -40, opacity: 0.55 },
  { top: 82, width: 13, seconds: 110, delay: -90, opacity: 0.75 },
];

export function StorySky() {
  const still = useStill();
  useEffect(() => { document.documentElement.dataset.still = still ? "1" : "0"; }, [still]);
  return (
    <>
      <div aria-hidden="true" className="sky">
        <svg className="sky-moon" viewBox="0 0 100 100"><path d="M68 8a44 44 0 1 0 24 62A36 36 0 0 1 68 8Z" /></svg>
        {CLOUDS.map((c, i) => (
          <svg key={i} className="sky-cloud" viewBox="0 0 200 90" style={{ top: `${c.top}%`, width: `${c.width}rem`, opacity: c.opacity, animationDuration: `${c.seconds}s`, animationDelay: `${c.delay}s` }}>
            <path d="M40 80C8 80 6 42 38 40 36 14 74 6 90 28 104-2 158 6 154 44c36-4 40 36 8 36Z" />
          </svg>
        ))}
        {STARS.map((s, i) => (
          <svg key={i} className={`sky-star ${s.gold ? "is-gold" : ""}`} viewBox="-12 -12 24 24" style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}>
            <path d="M0-12C1-3 3-1 12 0 3 1 1 3 0 12-1 3-3 1-12 0-3-1-1-3 0-12Z" />
          </svg>
        ))}
        <span className="sky-shoot" />
      </div>
      <button type="button" className="motion-toggle" aria-pressed={still} onClick={() => setStill(!still)}>
        {still ? "Play motion" : "Pause motion"}
      </button>
    </>
  );
}
