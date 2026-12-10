"use client";
import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import Gauge from "./Gauge";
import { bandFor } from "./bands";

const PROMISES = [
  { id: 1, who: "J", color: "#C9F65A", name: "Jamie", title: "Walk the dog for 10 minutes" },
  { id: 2, who: "S", color: "#F2B880", name: "Sam", title: "Reply to mom's text today" },
  { id: 3, who: "Y", color: "#9AD1D4", name: "You", title: "Gym before work" },
];
type Chip = { id: number; text: string; good: boolean };

export default function Simulator() {
  const [score, setScore] = useState(700);
  const [done, setDone] = useState<Record<number, "kept" | "flopped">>({});
  const [chips, setChips] = useState<Chip[]>([]);
  const seq = useRef(0);

  function act(id: number, kept: boolean) {
    if (done[id]) return;
    const delta = kept ? 10 : -15;
    setDone((d) => ({ ...d, [id]: kept ? "kept" : "flopped" }));
    setScore((s) => Math.min(850, Math.max(300, s + delta)));
    const chip = { id: ++seq.current, text: kept ? "+10" : "−15", good: kept };
    setChips((c) => [...c, chip]);
    setTimeout(() => setChips((c) => c.filter((x) => x.id !== chip.id)), 1100);
  }

  return (
    <div className="sim">
      <div className="sim-gauge">
        <span className="badge">Try it · example</span>
        <Gauge value={score} />
        <div className="chips" aria-live="polite">
          {chips.map((c) => <span key={c.id} className={`chip ${c.good ? "good" : "bad"}`}>{c.text}</span>)}
        </div>
        <p className="sim-note">{score === 700 ? "Everyone starts at 700. Tap a button →" : `You're ${bandFor(score).name}. ${score > 700 ? "Keep it up." : "Don't flop again."}`}</p>
      </div>
      <div className="sim-list">
        <div className="avatars" aria-label="Example circle">
          {PROMISES.map((p) => <span key={p.id} className="av" style={{ background: p.color }}>{p.who}</span>)}
          <span className="av more">+1</span>
          <span className="muted" style={{ marginLeft: 8 }}>Example circle</span>
        </div>
        {PROMISES.map((p) => (
          <div className={`sim-row ${done[p.id] ?? ""}`} key={p.id}>
            <span className="av sm" style={{ background: p.color }}>{p.who}</span>
            <div className="desc"><strong>{p.title}</strong><span className="muted">{done[p.id] === "kept" ? "Kept · +10" : done[p.id] === "flopped" ? "Flopped · −15" : `${p.name} promised`}</span></div>
            {!done[p.id] ? (
              <div className="actions" style={{ width: "auto", padding: 0 }}>
                <button className="small" onClick={() => act(p.id, true)}>Kept</button>
                <button className="small danger" onClick={() => act(p.id, false)}>Flopped</button>
              </div>
            ) : <span className={`pill ${done[p.id] === "flopped" ? "red" : ""}`}>{done[p.id]}</span>}
          </div>
        ))}
        <button className="small" style={{ marginTop: 10 }} onClick={() => { setScore(700); setDone({}); }}><RotateCcw size={14} /> Reset demo</button>
      </div>
    </div>
  );
}
