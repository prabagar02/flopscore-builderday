"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ensureSession } from "@/lib/supabase/browser";

const TIMEOUT_MS = 15000;

export default function StartButton({ label = "Start my score" }: { label?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset when the page is shown again (back/forward cache or Next's preserved route state).
  useEffect(() => {
    const onShow = () => setPending(false);
    window.addEventListener("pageshow", onShow);
    return () => { window.removeEventListener("pageshow", onShow); setPending(false); };
  }, []);

  async function start() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await Promise.race([
        ensureSession(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("This is taking too long. Check your connection and try again.")), TIMEOUT_MS)),
      ]);
      router.push("/app");
      setTimeout(() => setPending(false), 1500);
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
