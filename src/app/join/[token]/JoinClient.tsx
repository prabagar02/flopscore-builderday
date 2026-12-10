"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ensureSession, getSupabase } from "@/lib/supabase/browser";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function JoinClient({ token }: { token: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "joining" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const valid = typeof token === "string" && UUID.test(token);

  async function join() {
    if (!valid || state === "joining") return;
    setState("joining"); setError(null);
    try {
      await ensureSession();
      const { data, error } = await getSupabase().rpc("join_circle", { p_token: token });
      if (error) throw new Error(error.message === "invite not found" ? "This invite link is invalid or expired." : error.message);
      localStorage.setItem("flop.circle", data as string);
      router.replace("/app");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not join");
      setState("error");
    }
  }


  return (
    <div className="wrap center">
      <div className="card" style={{ maxWidth: 440 }}>
        <Link href="/" className="brandrow" aria-label="FlopScore home"><span className="brand">flop<span className="dot" /></span><span className="descriptor">the follow-through score</span></Link>
        <h2 style={{ letterSpacing: "-.7px" }}>You&apos;re invited to a FlopScore circle</h2>
        <p className="muted">Join to see the circle&apos;s promises and leaderboard. You&apos;ll get an anonymous session on this device — no email needed.</p>
        {valid ? (
          <button className="lime" onClick={join} disabled={state === "joining"} style={{ width: "100%" }}>
            {state === "joining" ? "Joining…" : "Join circle"}
          </button>
        ) : (
          <div className="error" role="alert">This invite link looks malformed.</div>
        )}
        {error && <div className="error" role="alert">{error}</div>}
      </div>
    </div>
  );
}
