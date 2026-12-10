import Link from "next/link";
import { Camera, ShieldCheck, Trophy, Users, Zap, MailX, FileDown, Check, X } from "lucide-react";
import StartButton from "@/components/StartButton";
import HeroDemo from "@/components/landing/HeroDemo";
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
    <div className="dark-land">
    <div className="wrap landing">
      <header className="top">
        <Link href="/" className="brandrow" aria-label="FlopScore home"><span className="brand">flop<span className="dot" /></span></Link>
        <span className="top-right"><span className="descriptor">The follow-through club</span><Link href="/app" className="pillbtn">My score ↗</Link></span>
      </header>

      <section className="hero2">
        <div className="eyebrow">Your word has a score.</div>
        <h1 className="mega"><span>DON&apos;T</span><span className="lime-t">FLOP<i className="megadot" /></span></h1>
        <p className="tagline2">A credit score for keeping your word.</p>
        <p className="sub2">Make promises. Prove it. Call out your friends.</p>
        <HeroDemo />
        <div className="hero-cta"><StartButton label="Get my FlopScore ↗" /></div>
        <p className="fine">Free · no email · no banks · just bragging rights</p>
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
              <div className="rt-stamp ok">VERIFIED ✓</div>
            </div>
            <div>
              <div className="eyebrow">Sample report</div>
              <h2 style={{ margin: "8px 0", letterSpacing: "-.7px" }}>Your official Follow-Through Report</h2>
              <p className="muted">Score summary, ranges, promise history, peer reviews and how to dispute a flop (spoiler: you can&apos;t). Here&apos;s Alex&apos;s.</p>
              <a className="btn lime" href="/flopscore-sample-report.pdf" download><FileDown size={16} /> Download sample report (PDF)</a>
              <p className="fine">Sample report for a fictional member.</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal>
          <div className="share2">
            <div className="story" aria-label="Example share card">
              <div className="story-bar"><i /><i /><i /></div>
              <div className="story-brand">flop<span className="dot" /></div>
              <div className="story-k">MY FOLLOW-THROUGH SCORE</div>
              <div className="story-score">742</div>
              <div className="story-band">RELIABLE</div>
              <div className="story-meta">12 kept · 2 flopped</div>
              <div className="story-cta">Don&apos;t flop. What&apos;s yours?</div>
              <span className="story-ex">Example</span>
            </div>
            <div>
              <div className="eyebrow">#DontFlop</div>
              <h2 className="h2big">Post your score.<br />Dare your friends.</h2>
              <p className="muted">Every player gets a story-sized card of their real score. One tap to share. Tag the friend who still owes you a charger.</p>
              <StartButton label="Get my score card ↗" />
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <div className="faq">
          <Reveal><div className="card"><strong>Is this a real credit score?</strong><span className="muted">No. No banks, no financial data, nothing shared. It&apos;s a game about keeping your word.</span></div></Reveal>
          <Reveal delay={80}><div className="card"><strong>Do I need an email?</strong><span className="muted">No. One tap starts an anonymous score on this device.</span></div></Reveal>
          <Reveal delay={160}><div className="card"><strong>Who sees my promises?</strong><span className="muted">Only people in your circle. Photos use private, short-lived links.</span></div></Reveal>
        </div>
      </section>

      <section className="section">
        <Reveal><LiveFeed /></Reveal>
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
    </div>
  );
}
