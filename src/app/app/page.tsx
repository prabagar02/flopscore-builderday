"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { ensureSession, getSupabase } from "@/lib/supabase/browser";
import { scoreFor, type Circle, type Commitment, type Member, type Profile, type ScoreEvent } from "@/lib/types";
import ScoreCard from "@/components/ScoreCard";
import CommitmentForm from "@/components/CommitmentForm";
import CommitmentList from "@/components/CommitmentList";
import ActivityFeed from "@/components/ActivityFeed";
import GroupSwitcher from "@/components/GroupSwitcher";
import ProofSheet from "@/components/ProofSheet";
import ShareCard from "@/components/ShareCard";

type Data = { circles: Circle[]; members: Member[]; profiles: Record<string, Profile>; commitments: Commitment[]; events: ScoreEvent[] };

export default function Dashboard() {
  const [userId, setUserId] = useState<string | null>(null);
  const [circleId, setCircleId] = useState<string | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<{ c: Commitment; mode: "submit" | "view" } | null>(null);

  const load = useCallback(async (cid: string) => {
    const sb = getSupabase();
    const [circles, members, commitments, events] = await Promise.all([
      sb.from("circles").select("*").order("created_at"),
      sb.from("circle_members").select("*").eq("circle_id", cid),
      sb.from("commitments").select("*").eq("circle_id", cid).order("created_at", { ascending: false }).range(0, 999),
      sb.from("score_events").select("*").eq("circle_id", cid).order("created_at", { ascending: false }).range(0, 4999),
    ]);
    const err = circles.error || members.error || commitments.error || events.error;
    if (err) throw err;
    const ids = (members.data as Member[]).map((m) => m.user_id);
    const profs = ids.length ? await sb.from("profiles").select("id,display_name").in("id", ids) : { data: [], error: null };
    if (profs.error) throw profs.error;
    setData({
      circles: circles.data as Circle[],
      members: members.data as Member[],
      profiles: Object.fromEntries((profs.data as Profile[]).map((p) => [p.id, p])),
      commitments: commitments.data as Commitment[],
      events: events.data as ScoreEvent[],
    });
  }, []);

  const init = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { userId, personalCircle } = await ensureSession();
      setUserId(userId);
      const saved = typeof window !== "undefined" ? localStorage.getItem("flop.circle") : null;
      const cid = saved ?? personalCircle;
      try { await load(cid); setCircleId(cid); }
      catch { await load(personalCircle); setCircleId(personalCircle); }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your score");
    } finally { setLoading(false); }
  }, [load]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { init(); }, [init]);

  const refresh = useCallback(async () => {
    if (!circleId) return;
    try { setError(null); await load(circleId); } catch (e) { setError(e instanceof Error ? e.message : "Refresh failed"); }
  }, [circleId, load]);

  const selectCircle = useCallback(async (cid: string) => {
    try { setError(null); await load(cid); setCircleId(cid); localStorage.setItem("flop.circle", cid); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not open circle"); }
  }, [load]);

  // Realtime: refetch when commitments or score events change in the selected circle.
  useEffect(() => {
    if (!circleId) return;
    const sb = getSupabase();
    let t: ReturnType<typeof setTimeout> | null = null;
    const bump = () => { if (t) clearTimeout(t); t = setTimeout(() => { load(circleId).catch(() => {}); }, 250); };
    const ch = sb.channel(`circle-${circleId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "commitments", filter: `circle_id=eq.${circleId}` }, bump)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "score_events", filter: `circle_id=eq.${circleId}` }, bump)
      .subscribe((status) => { if (status === "SUBSCRIBED") bump(); });
    // Fallback poll in case an event lands before the channel finishes joining.
    const poll = setInterval(bump, 15000);
    return () => { if (t) clearTimeout(t); clearInterval(poll); sb.removeChannel(ch); };
  }, [circleId, load]);

  async function createCircle(name: string) {
    const { data: id, error } = await getSupabase().rpc("create_circle", { p_name: name });
    if (error) throw new Error(error.message);
    await selectCircle(id as string);
  }

  async function rename() {
    const current = userId && data ? data.profiles[userId]?.display_name ?? "" : "";
    const next = window.prompt("Your display name (1–40 characters)", current)?.trim();
    if (!next || next === current) return;
    const { error } = await getSupabase().rpc("set_display_name", { p_name: next });
    if (error) { setError(error.message); return; }
    await refresh();
  }

  const circle = data?.circles.find((c) => c.id === circleId);
  const myScore = data && userId ? scoreFor(data.events, userId) : 700;
  const myEvents = useMemo(() => (data && userId ? data.events.filter((e) => e.user_id === userId) : []), [data, userId]);
  const active = data?.commitments.filter((c) => c.status === "open") ?? [];
  const done = data?.commitments.filter((c) => c.status !== "open") ?? [];
  const leaderboard = useMemo(() => {
    if (!data) return [];
    return data.members
      .map((m) => ({ id: m.user_id, name: data.profiles[m.user_id]?.display_name ?? "Member", score: scoreFor(data.events, m.user_id) }))
      .sort((a, b) => b.score - a.score);
  }, [data]);

  async function createCommitment(title: string, due: string | null) {
    const { error } = await getSupabase().rpc("create_commitment", { p_circle: circleId, p_title: title, p_due: due });
    if (error) throw new Error(error.message);
    await refresh();
  }

  async function resolve(id: string, outcome: "completed" | "missed") {
    const { error } = await getSupabase().rpc("resolve_commitment", { p_id: id, p_outcome: outcome });
    if (error) throw new Error(error.message);
    await refresh();
  }

  if (loading) return <div className="wrap center"><p className="muted">Loading your score…</p></div>;

  if (!data || !userId || !circle) {
    return (
      <div className="wrap center">
        <div>
          <p className="error" role="alert">{error ?? "Could not load your score."}</p>
          <button className="lime" onClick={init}>Retry</button>
          <p className="notice"><Link href="/">Back to home</Link></p>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap">
      <header className="top">
        <Link href="/" className="brandrow" aria-label="FlopScore home"><span className="brand">flop<span className="dot" /></span><span className="descriptor">the follow-through score</span></Link>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="outline" onClick={rename} aria-label="Edit display name">{data.profiles[userId]?.display_name ?? "You"} ✎</button>
          <button className="outline" onClick={refresh} aria-label="Refresh"><RefreshCw size={16} /></button>
        </div>
      </header>

      {error && <div className="error" role="alert">{error}<button className="small" onClick={refresh}>Retry</button></div>}

      <section className="hero">
        <div>
          <div className="eyebrow">{circle.personal ? "Personal circle" : "Shared circle"}</div>
          <h1 style={{ fontSize: "clamp(30px,4vw,46px)" }}>{circle.name}</h1>
          <p>
            {active.length} active · {done.filter((c) => c.status === "completed").length} kept · {done.filter((c) => c.status === "missed").length} missed.
            Deadlines are reminders only — you decide when a promise is kept or missed.
          </p>
        </div>
        <ScoreCard score={myScore} events={myEvents} circleName={circle.personal ? "personal" : circle.name} />
      </section>

      <div className="section-head"><div><h2>Your commitments</h2><p>Small promises. Real progress.</p></div></div>
      <div className="grid">
        <div className="stack">
          <section className="card">
            <h3>New promise</h3>
            <CommitmentForm onCreate={createCommitment} />
          </section>
          <section className="card">
            <h3>Up next</h3>
            <CommitmentList items={active} userId={userId} profiles={data.profiles} onResolve={resolve} onProof={(c) => setSheet({ c, mode: "submit" })} onViewProof={(c) => setSheet({ c, mode: "view" })} empty="Nothing open. Add a small promise above." />
          </section>
          <section className="card">
            <h3>History</h3>
            <CommitmentList items={done} userId={userId} profiles={data.profiles} onResolve={resolve} onViewProof={(c) => setSheet({ c, mode: "view" })} empty="Resolved promises will appear here." />
          </section>
        </div>
        <div className="stack">
          <ShareCard score={myScore} kept={myEvents.filter((e) => e.kind === "complete").length} flopped={myEvents.filter((e) => e.kind === "missed").length} name={data.profiles[userId]?.display_name ?? "me"} />
          <GroupSwitcher circles={data.circles} current={circle} onSelect={selectCircle} onCreate={createCircle} />
          <section className="card">
            <h3>Circle leaderboard</h3>
            {leaderboard.map((p) => (
              <div className="person" key={p.id}>
                <div className="avatar">{p.name.slice(0, 1).toUpperCase()}</div>
                <strong>{p.id === userId ? `${p.name} (you)` : p.name}</strong>
                <span className="pill">{p.score}</span>
              </div>
            ))}
          </section>
          <section className="card">
            <h3>Activity</h3>
            <ActivityFeed events={data.events} commitments={data.commitments} profiles={data.profiles} userId={userId} />
          </section>
          {(() => {
            const pending = data.commitments.filter((c) => c.status === "completed" && c.proof_path && !c.peer_verified_by && c.owner_id !== userId);
            return pending.length > 0 ? (
              <section className="card">
                <h3>Waiting for your review</h3>
                {pending.map((c) => (
                  <div className="person" key={c.id}>
                    <strong>{c.title}<span className="muted" style={{ display: "block" }}>{data.profiles[c.owner_id]?.display_name ?? "Member"}</span></strong>
                    <button className="small" onClick={() => setSheet({ c, mode: "view" })}>Review</button>
                  </div>
                ))}
              </section>
            ) : null;
          })()}
          <p className="notice">Your score lives in an anonymous session on this device. Clearing browser data starts a new one.</p>
        </div>
      </div>
      {sheet && (
        <ProofSheet
          commitment={data.commitments.find((c) => c.id === sheet.c.id) ?? sheet.c}
          mode={sheet.mode}
          userId={userId}
          profiles={data.profiles}
          hasOtherMembers={data.members.length > 1}
          onClose={() => setSheet(null)}
          onDone={refresh}
        />
      )}
    </div>
  );
}
