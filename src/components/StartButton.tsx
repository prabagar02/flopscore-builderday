"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ensureSession } from "@/lib/supabase/browser";

export default function StartButton({ label = "Start my score" }: { label?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await ensureSession();
      router.push("/app");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start. Please try again.");
      setPending(false);
    }
  }

  return (
    <div>
      <button className="lime" onClick={start} disabled={pending} aria-busy={pending}>
        {pending ? "Starting…" : label}
      </button>
      {error && <div className="error" role="alert">{error}</div>}
    </div>
  );
}
