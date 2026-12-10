import type { ScoreEvent } from "@/lib/types";

export default function ScoreCard({ score, events, circleName }: { score: number; events: ScoreEvent[]; circleName: string }) {
  const last = events[0];
  const pct = Math.min(100, Math.max(0, ((score - 300) / 550) * 100));
  const sub = last
    ? `${last.delta > 0 ? "+" : ""}${last.delta} · ${last.kind === "complete" ? "Self-reported completion" : last.kind === "missed" ? "Missed promise" : "Peer verified"}`
    : "Everyone starts at 700 · +10 kept · −15 missed";
  return (
    <div className="score" aria-live="polite">
      <div className="eyebrow">Your score · {circleName}</div>
      <div className="num">{score}</div>
      <div className="sub">{sub}</div>
      <div className="track"><span style={{ width: `${pct}%` }} /></div>
      <div className="scale"><span>300</span><span>850</span></div>
    </div>
  );
}
