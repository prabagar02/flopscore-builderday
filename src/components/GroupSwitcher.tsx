"use client";
import { useState } from "react";
import { Copy, Users } from "lucide-react";
import type { Circle } from "@/lib/types";

type Props = {
  circles: Circle[];
  current: Circle;
  onSelect: (id: string) => void;
  onCreate: (name: string) => Promise<void>;
};

export default function GroupSwitcher({ circles, current, onSelect, onCreate }: Props) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const invite = !current.personal && typeof window !== "undefined" ? `${window.location.origin}/join/${current.invite_token}` : null;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n || n.length > 60) { setError("Circle name must be 1–60 characters"); return; }
    setBusy(true); setError(null);
    try { await onCreate(n); setName(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not create circle"); }
    finally { setBusy(false); }
  }

  async function copy() {
    if (!invite) return;
    try { await navigator.clipboard.writeText(invite); setMsg("Invite link copied. Send it to a friend."); }
    catch { setMsg(invite); }
  }

  return (
    <section className="card">
      <h3><Users size={18} style={{ verticalAlign: "-3px" }} /> Circles</h3>
      <div className="form">
        <select aria-label="Choose circle" value={current.id} onChange={(e) => onSelect(e.target.value)}>
          {circles.map((c) => <option key={c.id} value={c.id}>{c.personal ? `${c.name} (personal)` : c.name}</option>)}
        </select>
      </div>
      {invite ? (
        <>
          <button className="lime" style={{ width: "100%" }} onClick={copy}><Copy size={15} style={{ verticalAlign: "-2px" }} /> Copy invite link</button>
          {msg && <p className="notice" style={{ overflowWrap: "anywhere" }}>{msg}</p>}
          <p className="notice">Only people with this private link can join. Scores are counted per circle.</p>
        </>
      ) : (
        <p className="notice">Your personal circle is private. Create a shared circle to invite friends.</p>
      )}
      <form className="form" onSubmit={create} style={{ marginTop: 10 }}>
        <input aria-label="New circle name" placeholder="New circle name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="outline" type="submit" disabled={busy}>{busy ? "Creating…" : "Create circle"}</button>
      </form>
      {error && <div className="error" role="alert">{error}</div>}
    </section>
  );
}
