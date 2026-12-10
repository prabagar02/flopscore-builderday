// Circle/invite checks against the real Supabase project with three anonymous sessions.
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const mk = async () => { const c = createClient(url, key, { auth: { persistSession: false } }); const { data } = await c.auth.signInAnonymously(); await c.rpc("bootstrap", {}); return [c, data.user.id]; };
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };

const [a, ua] = await mk(); const [b, ub] = await mk(); const [c] = await mk();
const { data: circle } = await a.rpc("create_circle", { p_name: "Test Club" });
const { data: row } = await a.from("circles").select("*").eq("id", circle).single();
const { data: personal } = await a.from("circles").select("*").eq("personal", true).single();
ok((await b.rpc("join_circle", { p_token: personal.invite_token })).error, "personal circle cannot be joined");
ok(!(await b.rpc("join_circle", { p_token: row.invite_token })).error, "join via invite token");
ok(!(await b.rpc("join_circle", { p_token: row.invite_token })).error, "re-join is idempotent");
const { data: cm } = await a.rpc("create_commitment", { p_circle: circle, p_title: "Shared promise" });
ok((await b.from("commitments").select("*").eq("circle_id", circle)).data.length === 1, "member sees circle commitments");
ok((await b.from("profiles").select("*").eq("id", ua)).data.length === 1, "member sees co-member profile");
ok((await c.from("commitments").select("*").eq("circle_id", circle)).data.length === 0, "outsider sees no commitments");
ok((await c.from("circles").select("*").eq("id", circle)).data.length === 0, "outsider cannot read invite token");
ok((await c.from("profiles").select("*").eq("id", ua)).data.length === 0, "outsider cannot see profiles");
ok((await b.rpc("resolve_commitment", { p_id: cm.id, p_outcome: "completed" })).error, "member cannot resolve someone else's promise");
ok((await b.rpc("verify_commitment", { p_id: cm.id })).error, "cannot verify without proof");
ok((await c.rpc("join_circle", { p_token: "00000000-0000-0000-0000-000000000000" })).error, "bad token rejected");
ok(!(await b.rpc("set_display_name", { p_name: "Bea" })).error && (await a.from("profiles").select("display_name").eq("id", ub).single()).data.display_name === "Bea", "rename visible to circle");
