"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { bandFor, BANDS } from "@/components/landing/bands";

/** Draws a 1080x1350 story-style card of the user's real score and shares or downloads it. */
function draw(score: number, kept: number, flopped: number, name: string): HTMLCanvasElement {
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#173D2B"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#F5F3E9"; g.font = "900 96px system-ui, -apple-system, sans-serif"; g.fillText("flop", 80, 170);
  g.fillStyle = "#C9F65A"; g.beginPath(); g.arc(80 + g.measureText("flop").width + 22, 150, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#C9F65A"; g.font = "800 40px system-ui, sans-serif"; g.fillText("MY FOLLOW-THROUGH SCORE", 80, 300);
  // gauge
  const cx = W / 2, cy = 720, r = 330;
  BANDS.forEach((b) => {
    const a0 = Math.PI + ((b.min - 300) / 550) * Math.PI, a1 = Math.PI + ((Math.min(850, b.max + 1) - 300) / 550) * Math.PI;
    g.strokeStyle = b.color; g.globalAlpha = b.name === bandFor(score).name ? 1 : 0.35; g.lineWidth = 56;
    g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
  });
  g.globalAlpha = 1;
  const a = Math.PI + ((score - 300) / 550) * Math.PI;
  g.strokeStyle = "#fff"; g.lineWidth = 14; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (r - 40) * Math.cos(a), cy + (r - 40) * Math.sin(a)); g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy, 22, 0, Math.PI * 2); g.fill();
  g.textAlign = "center"; g.font = "900 220px system-ui, sans-serif"; g.fillText(String(score), cx, cy + 230);
  g.fillStyle = bandFor(score).color; g.font = "900 64px system-ui, sans-serif"; g.fillText(bandFor(score).name.toUpperCase(), cx, cy + 320);
  g.fillStyle = "#D6E3D4"; g.font = "600 44px system-ui, sans-serif"; g.fillText(`${kept} kept · ${flopped} flopped · ${name}`, cx, cy + 410);
  g.fillStyle = "#C9F65A"; g.font = "800 46px system-ui, sans-serif"; g.fillText("Don't flop. What's yours?", cx, H - 120);
  g.fillStyle = "#9FB59F"; g.font = "600 34px system-ui, sans-serif"; g.fillText("flopscore-builderday.vercel.app · not a real credit score", cx, H - 60);
  return c;
}

export default function ShareCard({ score, kept, flopped, name }: { score: number; kept: number; flopped: number; name: string }) {
  const [msg, setMsg] = useState<string | null>(null);
  async function share() {
    setMsg(null);
    const canvas = draw(score, kept, flopped, name);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/png"));
    if (!blob) { setMsg("Could not create image"); return; }
    const file = new File([blob], `flopscore-${score}.png`, { type: "image/png" });
    const text = `My FlopScore is ${score} (${bandFor(score).name}). A credit score for keeping your word. What's yours?`;
    const url = window.location.origin;
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text, url }); return; }
    } catch { /* user cancelled or share failed: fall back to download */ }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    try { await navigator.clipboard.writeText(`${text} ${url}`); setMsg("Image downloaded and caption copied. Post it!"); }
    catch { setMsg("Image downloaded. Post it with #DontFlop"); }
  }
  return (
    <section className="card share">
      <h3>Share your score</h3>
      <p className="muted">Post your real score card to your story. #DontFlop</p>
      <button className="lime" style={{ width: "100%" }} onClick={share}><Share2 size={16} /> Share my score card</button>
      {msg && <p className="notice">{msg}</p>}
    </section>
  );
}
