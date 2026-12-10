"use client";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ title: z.string().trim().min(1, "Write what you'll do").max(100, "Keep it under 100 characters") });

export default function CommitmentForm({ onCreate }: { onCreate: (title: string, due: string | null) => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const parsed = schema.safeParse({ title });
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setBusy(true); setError(null);
    try {
      await onCreate(parsed.data.title, due ? new Date(due).toISOString() : null);
      setTitle(""); setDue("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save. Try again.");
    } finally { setBusy(false); }
  }

  return (
    <form className="form" onSubmit={submit} aria-label="New commitment">
      <input aria-label="Commitment" placeholder="e.g. Walk the dog for 10 minutes" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />
      <input aria-label="Due (optional)" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} style={{ flex: "0 1 210px" }} />
      <button className="lime" type="submit" disabled={busy}>{busy ? "Saving…" : "Add promise"}</button>
      {error && <div className="error" role="alert" style={{ width: "100%" }}>{error}</div>}
    </form>
  );
}
