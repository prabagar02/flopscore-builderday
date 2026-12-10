import Link from "next/link";
import { Camera, ShieldCheck, Trophy, Users, Zap, MailX, FileDown, Check, X } from "lucide-react";
import StartButton from "@/components/StartButton";
import Gauge from "@/components/landing/Gauge";
import Simulator from "@/components/landing/Simulator";
import LiveFeed from "@/components/landing/LiveFeed";
import Reveal from "@/components/landing/Reveal";
import { BANDS } from "@/components/landing/bands";

const FACTORS = [
  { icon: <Check size={18} />, title: "Promises kept", impact: "+10 each", tone: "good", text: "Say it, do it, tap Done." },
  { icon: <ShieldCheck size={18} />, title: "Peer-verified proof", impact: "+10 bonus", tone: "good", text: "A friend checks your photo. No self-approval." },
  { icon: <X size={18} />, title: "Flops", impact: "−15 each", tone: "bad", text: "Missed it? Own it. Honesty is part of the score." },
  { icon: <Zap size={18} />, title: "Deadlines", impact: "No auto-penalty", tone: "neutral", text: "Due times are reminders. You decide kept or flopped." },
];

const FEATURES = [
  { icon: <Users />, title: "Private circles", text: "Make a circle, share an invite link, keep each other honest." },
  { icon: <Camera />, title: "Photo proof", text: "Snap it. Stored privately, only your circle can see it." },
  { icon: <ShieldCheck />, title: "Peer verify", text: "A friend approves your proof once for +10. Can't verify yourself." },
  { icon: <Trophy />, title: "Leaderboard", text: "Per-circle scores. Bragging rights, not bank rights." },
  { icon: <Zap />, title: "Live updates", text: "Friends' scores move on your screen in real time." },
  { icon: <MailX />, title: "No email", text: "One tap to start. Your score lives on your device." },
];

export default function Home() {
  return (
    <div className="wrap landing">
      <header className="top">
        <Link href="/" className="brandrow" aria-label="FlopScore home"><span className="brand">flop<span className="dot" /></span><span className="descriptor">the follow-through score</span></Link>
        <Link href="/app" className="tag">My score →</Link>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow">FlopScore · the follow-through club</div>
          <h1>Don&apos;t flop.</h1>
          <p className="tagline">A credit score for keeping your word.</p>
          <p>
            Make a promise. Prove it. Keep your score. Everyone starts at 700 — kept promises push you up,
            flops pull you down, and friends verify your proof.
          </p>
          <div className="cta-row">
            <StartButton />
            <a className="ghost-link" href="#try">Try it first ↓</a>
          </div>
          <p className="fine">No email. No banks. No real credit — just bragging rights.</p>
        </div>
        <div className="score hero-gauge">
          <span className="badge">Example · Alex</span>
          <Gauge value={742} />
          <div className="mini-report">
            <span><Check size={14} /> 12 kept</span><span><X size={14} /> 2 flopped</span><span><ShieldCheck size={14} /> 5 verified</span>
          </div>
        </div>
      </section>

      <section id="try" className="section">
        <Reveal><div className="section-head"><div><h2>Try it in 5 seconds</h2><p>No sign-up. Tap Kept or Flopped and watch the needle move.</p></div></div></Reveal>
        <Reveal><Simulator /></Reveal>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><h2>What&apos;s impacting your score</h2><p>Just like a credit report. Except it&apos;s about you showing up.</p></div></div></Reveal>
        <div className="factors">
          {FACTORS.map((f, i) => (
            <Reveal key={f.title} delay={i * 80}>
              <div className={`card factor ${f.tone}`}>
                <span className="ficon">{f.icon}</span>
                <div><strong>{f.title}</strong><span className="muted">{f.text}</span></div>
                <span className="impact">{f.impact}</span>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="bands card" role="table" aria-label="Score ranges">
            {BANDS.map((b) => (
              <div key={b.name} className={`bandcell ${b.name === "Decent" ? "here" : ""}`} role="row">
                <span className="bandbar" style={{ background: b.color }} />
                <strong>{b.name}</strong>
                <span className="muted">{b.min}–{b.max}</span>
                {b.name === "Decent" && <span className="you">You start here · 700</span>}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><h2>Everything inside</h2><p>All of this works today, on your phone.</p></div></div></Reveal>
        <div className="features">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 60}>
              <div className="card feature"><span className="ficon big">{f.icon}</span><strong>{f.title}</strong><span className="muted">{f.text}</span></div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal>
          <div className="report-cta">
            <div className="report-thumb" aria-hidden>
              <div className="rt-head"><b>flop●</b> Follow-Through Report</div>
              <div className="rt-score">742 <small>Reliable</small></div>
              <div className="rt-bars">{BANDS.map((b) => <i key={b.name} style={{ background: b.color }} />)}</div>
              <div className="rt-line" /><div className="rt-line short" /><div className="rt-line" /><div className="rt-line short" />
              <div className="rt-stamp">PARODY</div>
            </div>
            <div>
              <div className="eyebrow">Sample report</div>
              <h2 style={{ margin: "8px 0", letterSpacing: "-.7px" }}>Your official Follow-Through Report</h2>
              <p className="muted">Score summary, ranges, promise history, peer reviews and how to dispute a flop (spoiler: you can&apos;t). Here&apos;s Alex&apos;s.</p>
              <a className="btn lime" href="/flopscore-sample-report.pdf" download><FileDown size={16} /> Download sample report (PDF)</a>
              <p className="fine dark">Parody report for a fictional person. Not a credit report.</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal>
          <div className="share-cta card">
            <div>
              <div className="eyebrow" style={{ color: "#3d7a1c" }}>#DontFlop</div>
              <h2 style={{ margin: "6px 0", letterSpacing: "-.7px" }}>Post your score. Dare your friends.</h2>
              <p className="muted">Every player gets a story-sized score card of their real score, one tap to share. Tag the friend who still owes you a charger.</p>
            </div>
            <StartButton label="Get my score card" />
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal><LiveFeed /></Reveal>
      </section>

      <section className="section">
        <div className="faq">
          <Reveal><div className="card"><strong>Is this a real credit score?</strong><span className="muted">No. No banks, no financial data, nothing shared. It&apos;s a game about keeping your word.</span></div></Reveal>
          <Reveal delay={80}><div className="card"><strong>Do I need an email?</strong><span className="muted">No. One tap starts an anonymous score on this device.</span></div></Reveal>
          <Reveal delay={160}><div className="card"><strong>Who sees my promises?</strong><span className="muted">Only people in your circle. Photos use private, short-lived links.</span></div></Reveal>
        </div>
      </section>

      <section className="final-cta">
        <h2>Stop flopping. Start scoring.</h2>
        <StartButton />
      </section>

      <footer className="footer">
        A playful accountability score, not a credit score. Anonymous sessions live on this device only — clearing browser data starts a new score.
        Built for Supabase Builder Day Toronto.
      </footer>
    </div>
  );
}
