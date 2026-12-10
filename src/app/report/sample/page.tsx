import type { Metadata } from "next";
import { BANDS } from "@/components/landing/bands";

export const metadata: Metadata = { title: "Sample Follow-Through Report | FlopScore", robots: { index: false } };

const HISTORY = [
  { title: "Walk the dog for 10 minutes", opened: "2026-11-02", status: "Kept as agreed", proof: "Peer verified by Jamie", delta: "+20" },
  { title: "Reply to mom's text the same day", opened: "2026-11-05", status: "Kept as agreed", proof: "Self-reported", delta: "+10" },
  { title: "Gym before work (Tue/Thu)", opened: "2026-11-11", status: "Flopped — owned it", proof: "—", delta: "−15" },
  { title: "Return Sam's charger", opened: "2026-11-18", status: "Kept as agreed", proof: "Peer verified by Sam", delta: "+20" },
  { title: "Finish the hackathon demo", opened: "2026-12-10", status: "Kept as agreed", proof: "Peer verified by Priya", delta: "+20" },
];
const REVIEWS = [
  ["2026-12-10", "Priya (Hackathon Crew)", "Approved photo proof"],
  ["2026-11-18", "Sam (Roommates)", "Approved photo proof"],
  ["2026-11-02", "Jamie (Dog Walkers)", "Approved photo proof"],
];

export default function SampleReport() {
  const score = 742;
  return (
    <div className="report">
      <div className="report-page">
        <header className="rp-head">
          <div><span className="brand" style={{ fontSize: 30 }}>flop<span className="dot" /></span><div className="rp-sub">FlopScore Follow-Through Report™ as of 12/10/2026</div></div>
          <div className="rp-seal"><b>FLOPSCORE</b><span>VERIFIED REPORT</span><i>✓</i></div>
        </header>
        <div className="rp-meta"><span><b>Name:</b> Alex Example</span><span><b>Confirmation number:</b> FLOP-0742-DONTFLOP</span></div>

        <h2>Follow-Through Score Summary</h2>
        <div className="rp-summary">
          <div className="rp-score"><b>{score}</b><span>Reliable</span></div>
          <div>
            <h3>Where you stand</h3>
            <p>The FlopScore ranges from 300–850. Higher scores mean you do what you say. Your score is calculated only from promises you made in FlopScore circles — kept (+10), flopped (−15) and peer-verified proof (+10). Most friends would consider you reliable. Based on this score, you should be able to borrow a charger with average interest and offers.</p>
          </div>
        </div>
        <table className="rp-bands">
          <tbody>
            <tr><th>Range</th>{BANDS.map((b) => <td key={b.name} className={b.name === "Reliable" ? "here" : ""}>{b.min}–{b.max}<br /><b>{b.name}</b></td>)}</tr>
            <tr><th>Friends who&apos;d lend you a charger</th><td>4%</td><td>21%</td><td>55%</td><td className="here">83%</td><td>100%</td></tr>
          </tbody>
        </table>

        <h2>What&apos;s impacting your score</h2>
        <p className="rp-small">Listed in order of impact — the first has the largest impact.</p>
        <ul className="rp-list">
          <li>Number of promises kept as agreed in the last 60 days: <b>12</b></li>
          <li>Number of promises with peer-verified photo proof: <b>5</b></li>
          <li>Number of flops (owned honestly, no excuses): <b>2</b></li>
          <li>Number of times you said &quot;I&apos;ll do it tomorrow&quot;: <b>not tracked (yet)</b></li>
        </ul>

        <h2>Promise History</h2>
        <p className="rp-small">Each promise you&apos;ve made. Retained for as long as your friends remember (forever).</p>
        <table className="rp-table">
          <thead><tr><th>Promise</th><th>Date opened</th><th>Status</th><th>Proof</th><th>Impact</th></tr></thead>
          <tbody>{HISTORY.map((h) => <tr key={h.title}><td>{h.title}</td><td>{h.opened}</td><td>{h.status}</td><td>{h.proof}</td><td className={h.delta.startsWith("−") ? "neg" : "pos"}>{h.delta}</td></tr>)}</tbody>
        </table>

        <h2>Peer Reviews to the File</h2>
        <p className="rp-small">The following circle members reviewed your proof. A peer can verify a promise exactly once, and nobody can verify their own.</p>
        <table className="rp-table"><tbody>{REVIEWS.map(([d, w, a]) => <tr key={d}><td>{d}</td><td>{w}</td><td>{a}</td></tr>)}</tbody></table>

        <h2>Collection Accounts</h2>
        <p>No unreturned chargers on file.</p>

        <h2>How can I dispute a flop?</h2>
        <p>You can&apos;t. You said you&apos;d do it. Make a new promise and keep it — that&apos;s the only way up.</p>

        <footer className="rp-foot">
          Sample report for a fictional member. FlopScore measures follow-through, not finances, and is not affiliated with any credit bureau.
          Make your own at flopscore-builderday.vercel.app
        </footer>
      </div>
    </div>
  );
}
