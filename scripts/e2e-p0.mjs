// End-to-end check of P0 against the real Supabase project using anonymous sessions.
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const mk = () => createClient(url, key, { auth: { persistSession: false } });
const score = (ev, uid) => Math.min(850, Math.max(300, 700 + ev.filter(e => e.user_id === uid).reduce((a, e) => a + e.delta, 0)));
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };

const a = mk(); const { data: sa } = await a.auth.signInAnonymously(); const ua = sa.user.id;
const { data: circle } = await a.rpc("bootstrap", {});
const { data: circle2 } = await a.rpc("bootstrap", {}); ok(circle === circle2, "bootstrap idempotent");
const { data: c1 } = await a.rpc("create_commitment", { p_circle: circle, p_title: "Walk the dog for 10 minutes" });
await a.rpc("resolve_commitment", { p_id: c1.id, p_outcome: "completed" });
let ev = (await a.from("score_events").select("*").eq("circle_id", circle)).data; ok(score(ev, ua) === 710, "complete -> 710");
const { data: c2 } = await a.rpc("create_commitment", { p_circle: circle, p_title: "Read 5 pages" });
await a.rpc("resolve_commitment", { p_id: c2.id, p_outcome: "missed" });
ev = (await a.from("score_events").select("*").eq("circle_id", circle)).data; ok(score(ev, ua) === 695, "missed -> 695");
await a.rpc("resolve_commitment", { p_id: c1.id, p_outcome: "completed" });
await a.rpc("resolve_commitment", { p_id: c2.id, p_outcome: "completed" });
ev = (await a.from("score_events").select("*").eq("circle_id", circle)).data; ok(score(ev, ua) === 695 && ev.length === 2, "repeat resolve gives no extra points");
const ins = await a.from("score_events").insert({ circle_id: circle, user_id: ua, commitment_id: c1.id, kind: "complete", delta: 10 }); ok(!!ins.error, "direct ledger insert denied");
const upd = await a.from("commitments").update({ status: "open" }).eq("id", c1.id).select(); ok(!!upd.error || (upd.data ?? []).length === 0, "direct status update denied");
const bad = await a.rpc("create_commitment", { p_circle: circle, p_title: "x".repeat(101) }); ok(!!bad.error, "title >100 rejected");

const b = mk(); await b.auth.signInAnonymously(); await b.rpc("bootstrap", {});
const bc = (await b.from("commitments").select("*").eq("circle_id", circle)).data; ok(bc.length === 0, "outsider cannot read another circle");
const bres = await b.rpc("resolve_commitment", { p_id: c1.id, p_outcome: "missed" }); ok(!!bres.error, "outsider cannot resolve");
const bcreate = await b.rpc("create_commitment", { p_circle: circle, p_title: "sneaky" }); ok(!!bcreate.error, "outsider cannot create in circle");
const anon = mk(); const anonRead = await anon.from("commitments").select("*"); ok((anonRead.data ?? []).length === 0, "no session sees nothing");
