import Link from "next/link";
import StartButton from "@/components/StartButton";

export default function Home() {
  return (
    <div className="wrap">
      <header className="top">
        <Link href="/" className="brand" aria-label="FLOP home">flop<span className="dot" /></Link>
        <Link href="/app" className="tag">Already started? Open my score →</Link>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow">The follow-through club</div>
          <h1>Make a promise.<br />Prove it.<br />Keep your score.</h1>
          <p>
            Turn the things you say you&apos;ll do into the things you actually do. Log small commitments,
            mark them kept or missed, and watch your reliability score move. No email needed.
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
        <div className="card"><strong>2 · Follow through</strong><span className="muted">Mark it kept (+10) or honestly missed (−15). Everyone starts at 700.</span></div>
        <div className="card"><strong>3 · Get seen</strong><span className="muted">Invite friends to a private circle. A friend can verify your photo proof for +10 more.</span></div>
      </div>

      <footer className="footer">
        A playful accountability score, not a credit score. Anonymous sessions live on this device only —
        clearing browser data starts a new score.
      </footer>
    </div>
  );
}
