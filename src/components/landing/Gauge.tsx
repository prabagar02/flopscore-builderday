"use client";
import { useEffect, useRef, useState } from "react";
import { BANDS, bandFor } from "./bands";

const C = 110, R = 88;
const pt = (v: number, r = R) => {
  const a = Math.PI - ((v - 300) / 550) * Math.PI;
  return [C + r * Math.cos(a), C - r * Math.sin(a)] as const;
};
const arc = (from: number, to: number) => {
  const [x1, y1] = pt(from), [x2, y2] = pt(to);
  return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`;
};

/** Credit-style semicircle gauge. Needle sweeps from 300 on mount; number counts up. */
export default function Gauge({ value, label = "Example score" }: { value: number; label?: string }) {
  const [shown, setShown] = useState(300);
  const [needle, setNeedle] = useState(300);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = requestAnimationFrame(() => setNeedle(value));
    const dur = reduce ? 1 : 900;
    const start = performance.now();
    const from = shown;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(from + (value - from) * e));
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(t0); if (raf.current) cancelAnimationFrame(raf.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const band = bandFor(value);
  const angle = ((needle - 300) / 550) * 180 - 90;
  return (
    <figure className="gauge" aria-label={`${label}: ${value}, ${band.name}`}>
      <svg viewBox="0 0 220 128" role="img" aria-hidden>
        {BANDS.map((b) => (
          <path key={b.name} d={arc(b.min, b.max + (b.max === 850 ? 0 : 1))} stroke={b.color} strokeWidth="16" fill="none" opacity={b.name === band.name ? 1 : 0.35} />
        ))}
        <g className="needle" style={{ transform: `rotate(${angle}deg)` }}>
          <line x1={C} y1={C} x2={C} y2={C - R + 10} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle cx={C} cy={C} r="7" fill="#fff" />
        <text x="18" y="126" fontSize="9" fill="#c2d4c2">300</text>
        <text x="186" y="126" fontSize="9" fill="#c2d4c2">850</text>
      </svg>
      <div className="gauge-num">{shown}</div>
      <div className="gauge-band" style={{ color: band.color }}>{band.name}</div>
    </figure>
  );
}
