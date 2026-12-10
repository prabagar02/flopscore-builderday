"use client";
import { useState } from "react";
import { Check, X, ArrowUpRight, Camera, ShieldCheck } from "lucide-react";
import type { Commitment, Profile } from "@/lib/types";

type Props = {
  items: Commitment[];
  userId: string;
  profiles: Record<string, Profile>;
  onResolve: (id: string, outcome: "completed" | "missed") => Promise<void>;
  onProof?: (c: Commitment) => void;
  onViewProof?: (c: Commitment) => void;
  empty: string;
};

function fmt(d: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function CommitmentList({ items, userId, profiles, onResolve, onProof, onViewProof, empty }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(id: string, outcome: "completed" | "missed") {
    if (busy) return;
    setBusy(id); setError(null);
    try { await onResolve(id, outcome); }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong"); }
    finally { setBusy(null); }
  }

  if (items.length === 0) return <p className="muted">{empty}</p>;

  return (
    <div>
      {error && <div className="error" role="alert">{error}</div>}
      {items.map((c) => {
        const mine = c.owner_id === userId;
        const who = mine ? "You" : profiles[c.owner_id]?.display_name ?? "Member";
        const due = fmt(c.due_at);
        return (
          <div className="task" key={c.id}>
            <div className={`symbol ${c.status === "completed" ? "done" : c.status === "missed" ? "miss" : ""}`} aria-hidden>
              {c.status === "completed" ? <Check size={20} /> : c.status === "missed" ? <X size={20} /> : <ArrowUpRight size={20} />}
            </div>
            <div className="desc">
              <strong>{c.title}</strong>
              <div className="muted">
                {who}{due ? ` · due ${due}` : ""}
                {c.status !== "open" && c.resolved_at ? ` · ${c.status} ${fmt(c.resolved_at)}` : ""}
              </div>
            </div>
            <div className="actions">
              {c.status === "open" && mine && (
                <>
                  <button className="small" disabled={busy === c.id} onClick={() => act(c.id, "completed")}>Done</button>
                  {onProof && <button className="small" disabled={busy === c.id} onClick={() => onProof(c)} aria-label="Done with photo proof"><Camera size={14} /> Proof</button>}
                  <button className="small danger" disabled={busy === c.id} onClick={() => act(c.id, "missed")}>Missed</button>
                </>
              )}
              {c.status === "open" && !mine && <span className="pill gray">Open</span>}
              {c.status === "completed" && !c.proof_path && <span className="pill">Self-reported</span>}
              {c.status === "completed" && c.proof_path && !c.peer_verified_by && (
                <button className="small" onClick={() => onViewProof?.(c)}>{mine ? "Proof · pending review" : "Review proof"}</button>
              )}
              {c.status === "completed" && c.peer_verified_by && (
                <button className="small" onClick={() => onViewProof?.(c)}><ShieldCheck size={14} /> Peer verified</button>
              )}
              {c.status === "missed" && <span className="pill red">Missed</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
