// Proof upload + peer verification checks against the real Supabase project.
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const mk = async () => { const c = createClient(url, key, { auth: { persistSession: false } }); const { data } = await c.auth.signInAnonymously(); await c.rpc("bootstrap", {}); return [c, data.user.id]; };
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const score = (ev, uid) => 700 + ev.filter(e => e.user_id === uid).reduce((a, e) => a + e.delta, 0);
// 1x1 PNG
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

const [a, ua] = await mk(); const [b, ub] = await mk(); const [c, uc] = await mk();
const { data: circle } = await a.rpc("create_circle", { p_name: "Proof Club" });
const { data: row } = await a.from("circles").select("invite_token").eq("id", circle).single();
await b.rpc("join_circle", { p_token: row.invite_token });
const { data: cm } = await a.rpc("create_commitment", { p_circle: circle, p_title: "Walk the dog for 10 minutes" });

const badPath = `${circle}/${ub}/${cm.id}/x.png`;
ok(!!(await a.storage.from("proofs").upload(badPath, png, { contentType: "image/png" })).error, "cannot upload under another user's folder");
ok(!!(await c.storage.from("proofs").upload(`${circle}/${uc}/${cm.id}/x.png`, png, { contentType: "image/png" })).error, "outsider cannot upload to circle");
ok(!!(await a.storage.from("proofs").upload(`${circle}/${ua}/${cm.id}/x.txt`, Buffer.from("hi"), { contentType: "text/plain" })).error, "non-image rejected");
const path = `${circle}/${ua}/${cm.id}/${crypto.randomUUID()}.png`;
ok(!(await a.storage.from("proofs").upload(path, png, { contentType: "image/png" })).error, "owner uploads proof");
ok(!!(await a.storage.from("proofs").upload(path, png, { contentType: "image/png", upsert: true })).error, "no overwrite");
ok(!!(await a.rpc("resolve_commitment", { p_id: cm.id, p_outcome: "completed", p_proof_path: `${circle}/${ua}/${cm.id}/missing.png` })).error, "resolve with non-existent proof rejected");
ok(!(await a.rpc("resolve_commitment", { p_id: cm.id, p_outcome: "completed", p_proof_path: path })).error, "resolve with proof");
ok(!!(await a.rpc("verify_commitment", { p_id: cm.id })).error, "self-verify rejected");
ok(!!(await c.rpc("verify_commitment", { p_id: cm.id })).error, "outsider cannot verify");
const signedB = await b.storage.from("proofs").createSignedUrl(path, 60); ok(!signedB.error, "member gets signed URL");
const signedC = await c.storage.from("proofs").createSignedUrl(path, 60); ok(!!signedC.error, "outsider cannot sign URL");
const pub = await fetch(`${url}/storage/v1/object/public/proofs/${path}`); ok(pub.status >= 400, "no public URL access");
ok(!(await b.rpc("verify_commitment", { p_id: cm.id })).error, "peer verifies");
await b.rpc("verify_commitment", { p_id: cm.id });
const ev = (await a.from("score_events").select("*").eq("circle_id", circle)).data;
ok(score(ev, ua) === 720 && ev.length === 2, "score 720 after complete + peer verify, no duplicate on repeat");
