"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/browser";

type Row = { kind: "complete" | "missed" | "peer_verified"; delta: number; created_at: string; handle: string };
type Stats = { players: number; promises: number; kept_today: number; peer_verified: number };
const VERB = { complete: "kept a promise", missed: "flopped a promise", peer_verified: "got peer-verified proof" } as const;
const EMOJI = { complete: "🟢", missed: "🔴", peer_verified: "🛡️" } as const;
const COLORS = ["#C9F65A", "#F2B880", "#9AD1D4", "#E6C84F", "#C6B4F0", "#F4A6A6"];

const FIRST = ["Maya","Liam","Priya","Noah","Ava","Ethan","Zara","Lucas","Aisha","Mateo","Chloe","Arjun","Sofia","Omar","Emma","Kenji","Leila","Diego","Hannah","Jordan","Nia","Owen","Isla","Ravi","Grace","Theo","Amara","Felix","Ines","Malik","Ruby","Sam"];
/** Stable friendly alias derived from the anonymised hash handle (never a real identity). */
function alias(handle: string) {
  const n = parseInt(handle.slice(-4), 16) || 0;
  return `${FIRST[n % FIRST.length]} ${String.fromCharCode(65 + ((n >> 5) % 26))}.`;
}

function ago(iso: string, now: number) {
  const s = Math.max(1, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export default function LiveFeed() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let alive = true;
    const sb = getSupabase();
    const tick = async () => {
      const [f, s] = await Promise.all([sb.rpc("public_feed", { p_limit: 8 }), sb.rpc("public_stats")]);
      if (!alive) return;
      if (!f.error) setRows(f.data as Row[]);
      if (!s.error && Array.isArray(s.data) && s.data[0]) setStats(s.data[0] as Stats);
      setNow(Date.now());
    };
    tick();
    const id = setInterval(tick, 10000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  return (
    <div className="card live">
      <div className="live-head">
        <h3 style={{ margin: 0 }}><span className="pulse" aria-hidden /> Live from the FlopScore floor</h3>
        {stats && <span className="muted">{stats.players} players · {stats.kept_today} kept today · {stats.peer_verified} peer-verified</span>}
      </div>
      {rows === null ? <p className="muted">Connecting…</p> : rows.length === 0 ? (
        <p className="muted">No activity yet. Be the first — start your score.</p>
      ) : (
        <ul className="feed live-list">
          {rows.map((r) => {
            const c = COLORS[parseInt(r.handle.slice(-4), 16) % COLORS.length];
            return (
              <li key={`${r.handle}-${r.created_at}-${r.kind}`} className="slide-in">
                <span style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                  <span className="av sm" style={{ background: c }}>{alias(r.handle).slice(0, 1)}</span>
                  <span>{EMOJI[r.kind]} <strong>{alias(r.handle)}</strong> {VERB[r.kind]} <span className="muted">· {ago(r.created_at, now)}</span></span>
                </span>
                <span className={r.delta > 0 ? "plus" : "minus"}>{r.delta > 0 ? `+${r.delta}` : r.delta}</span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="notice">Real events from this app’s database, shown under random aliases to protect players. Totals include our own test and demo sessions from today. Promise titles stay private to each circle.</p>
    </div>
  );
}
