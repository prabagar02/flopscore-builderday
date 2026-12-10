"use client";
import { useEffect, useState } from "react";
import { ShieldCheck, X } from "lucide-react";
import { getSupabase } from "@/lib/supabase/browser";
import type { Commitment, Profile } from "@/lib/types";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 5 * 1024 * 1024;

async function shrink(file: File): Promise<Blob> {
  // Resize to ~1280px on the long edge to keep uploads small; fall back to the original on failure.
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch { return file; }
}

type Props = {
  commitment: Commitment;
  mode: "submit" | "view";
  userId: string;
  profiles: Record<string, Profile>;
  hasOtherMembers: boolean;
  onClose: () => void;
  onDone: () => Promise<void>;
};

export default function ProofSheet({ commitment: c, mode, userId, profiles, hasOtherMembers, onClose, onDone }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signed, setSigned] = useState<string | null>(null);
  const mine = c.owner_id === userId;

  useEffect(() => {
    if (mode !== "view" || !c.proof_path) return;
    let alive = true;
    getSupabase().storage.from("proofs").createSignedUrl(c.proof_path, 120).then(({ data, error }) => {
      if (!alive) return;
      if (error) setError("Could not load the photo."); else setSigned(data.signedUrl);
    });
    return () => { alive = false; };
  }, [mode, c.proof_path]);

  async function submit() {
    if (!file || busy) return;
    if (!TYPES[file.type]) { setError("Use a JPEG, PNG or WebP photo."); return; }
    setBusy(true); setError(null);
    const sb = getSupabase();
    let path: string | null = null;
    try {
      const blob = await shrink(file);
      if (blob.size > MAX) throw new Error("Photo must be under 5 MB.");
      const type = blob.type && TYPES[blob.type] ? blob.type : file.type;
      path = `${c.circle_id}/${userId}/${c.id}/${crypto.randomUUID()}.${TYPES[type]}`;
      const up = await sb.storage.from("proofs").upload(path, blob, { contentType: type, upsert: false });
      if (up.error) throw new Error(up.error.message);
      const { error } = await sb.rpc("resolve_commitment", { p_id: c.id, p_outcome: "completed", p_proof_path: path });
      if (error) throw new Error(error.message);
      await onDone();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
      // Orphaned uploads stay private (members-only); they are never linked to a score.
    } finally { setBusy(false); }
  }

  async function verify() {
    if (busy) return;
    setBusy(true); setError(null);
    try {
      const { error } = await getSupabase().rpc("verify_commitment", { p_id: c.id });
      if (error) throw new Error(error.message);
      await onDone();
      onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not verify"); }
    finally { setBusy(false); }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Photo proof" style={{ position: "fixed", inset: 0, background: "rgba(20,37,29,.55)", display: "grid", placeItems: "end center", zIndex: 20, padding: 12 }} onClick={onClose}>
      <div className="card" style={{ width: "100%", maxWidth: 520, maxHeight: "90vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{c.title}</h3>
          <button className="small" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        {mode === "submit" ? (
          <>
            <p className="muted">Optional photo evidence. You&apos;ll get +10 now as a self-reported completion. {hasOtherMembers ? "Another circle member can review it for +10 more." : "Peer review needs a shared circle with at least one other member."}</p>
            <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={(e) => setFile(e.target.files?.[0] ?? null)} aria-label="Choose photo" />
            <p className="notice">Photos are stored privately and shown only to members of this circle via short-lived links. Avoid sensitive images.</p>
            <button className="lime" style={{ width: "100%", marginTop: 8 }} disabled={!file || busy} onClick={submit}>{busy ? "Uploading…" : "Mark done with proof"}</button>
          </>
        ) : (
          <>
            <p className="muted">
              {profiles[c.owner_id]?.display_name ?? "Member"}&apos;s proof ·{" "}
              {c.peer_verified_by ? `Peer verified by ${c.peer_verified_by === userId ? "you" : profiles[c.peer_verified_by]?.display_name ?? "a member"}` : "Self-reported · pending peer review"}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL, not optimizable */}
            {signed ? <img className="proofimg" src={signed} alt={`Proof photo for ${c.title}`} /> : !error && <p className="muted">Loading photo…</p>}
            {!c.peer_verified_by && !mine && (
              <button className="lime" style={{ width: "100%", marginTop: 12 }} disabled={busy} onClick={verify}><ShieldCheck size={15} style={{ verticalAlign: "-2px" }} /> {busy ? "Verifying…" : "Peer verify (+10 for them)"}</button>
            )}
            {!c.peer_verified_by && mine && <p className="notice">You can&apos;t verify your own proof. Ask a circle member to review it.</p>}
          </>
        )}
        {error && <div className="error" role="alert">{error}</div>}
      </div>
    </div>
  );
}
