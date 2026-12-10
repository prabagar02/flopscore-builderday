import Link from "next/link";
import StartButton from "@/components/StartButton";

export default function Home() {
  return (
    <div className="wrap">
      <header className="top">
        <Link href="/" className="brandrow" aria-label="FlopScore home"><span className="brand">flop<span className="dot" /></span><span className="descriptor">the follow-through score</span></Link>
        <Link href="/app" className="tag">Already started? Open my score →</Link>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow">FlopScore · the follow-through club</div>
          <h1>Don&apos;t flop.</h1>
          <p className="tagline">A credit score for keeping your word.</p>
          <p>
            Make a promise. Prove it. Keep your score. Everyone starts at 700 — kept promises push you up,
            flops pull you down, and friends can verify your proof. No email needed.
            <br /><span style={{ fontSize: 13, opacity: .8 }}>No banks, no real credit — just bragging rights.</span>
          </p>
          <StartButton />
        </div>
        <div className="score" aria-label="Example score preview">
          <span className="badge">Example preview</span>
          <div className="eyebrow" style={{ marginTop: 12 }}>Circle score</div>
          <div className="num">710</div>
          <div className="sub">+10 · “Walk the dog for 10 minutes” kept</div>
          <div className="track"><span style={{ width: `${((710 - 300) / 550) * 100}%` }} /></div>
          <div className="scale"><span>300</span><span>850</span></div>
        </div>
      </section>

      <div className="steps">
        <div className="card"><strong>1 · Promise</strong><span className="muted">Write a small, specific commitment with an optional due time.</span></div>
        <div className="card"><strong>2 · Don&apos;t flop</strong><span className="muted">Mark it kept (+10) or honestly flopped (−15). Everyone starts at 700, on a 300–850 scale.</span></div>
        <div className="card"><strong>3 · Get seen</strong><span className="muted">Invite friends to a private circle. A friend can verify your photo proof for +10 more.</span></div>
      </div>

      <footer className="footer">
        A playful accountability score, not a credit score. Anonymous sessions live on this device only —
        clearing browser data starts a new score.
      </footer>
    </div>
  );
}
