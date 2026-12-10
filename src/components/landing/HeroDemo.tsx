"use client";
import { useRef, useState } from "react";
import Gauge from "./Gauge";
import { bandFor } from "./bands";

const PROMISES = [
  "Go to the gym before work.",
  "Reply to mom's text today.",
  "Return Sam's charger. Finally.",
  "No doomscrolling after 11pm.",
  "Actually split the Uber this time.",
  "Water the plant I adopted.",
];
type Chip = { id: number; text: string; good: boolean };

export default function HeroDemo() {
  const [score, setScore] = useState(700);
  const [i, setI] = useState(0);
  const [chips, setChips] = useState<Chip[]>([]);
  const seq = useRef(0);

  function act(kept: boolean) {
    setScore((s) => Math.min(850, Math.max(300, s + (kept ? 10 : -15))));
    setI((n) => (n + 1) % PROMISES.length);
    const chip = { id: ++seq.current, text: kept ? "+10" : "−15", good: kept };
    setChips((c) => [...c, chip]);
    setTimeout(() => setChips((c) => c.filter((x) => x.id !== chip.id)), 1100);
  }

  return (
    <div className="hd">
      <div className="hd-top"><span>EXAMPLE SCORE · NOT YOURS YET</span><span className="hd-live"><i /> INTERACTIVE</span></div>
      <div className="hd-gauge">
        <Gauge value={score} label="Demo score" />
        <div className="chips" aria-live="polite">
          {chips.map((c) => <span key={c.id} className={`chip ${c.good ? "good" : "bad"}`}>{c.text}</span>)}
        </div>
      </div>
      <div className="hd-promise">
        <span className="muted">Today&apos;s promise</span>
        <strong key={i} className="slide-in">{PROMISES[i]}</strong>
        <div className="hd-btns">
          <button className="hd-kept" onClick={() => act(true)}>Kept +10</button>
          <button className="hd-flop" onClick={() => act(false)}>Flopped −15</button>
        </div>
      </div>
      <button className="hd-reset" onClick={() => { setScore(700); setI(0); }}>
        {score === 700 ? "Tap a button. Watch the needle." : `${bandFor(score).name} · reset demo`}
      </button>
    </div>
  );
}
