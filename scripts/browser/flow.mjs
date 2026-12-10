import { chromium } from "playwright-core";
const U = "https://flopscore-builderday.vercel.app";
const shots = process.argv[2];
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
// Phone-sized context (iPhone-ish), fresh storage = incognito
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto(U);
await page.screenshot({ path: `${shots}/1-landing-mobile.png`, fullPage: true });
await page.getByRole("button", { name: "Start my score" }).first().click();
await page.waitForURL("**/app"); await page.getByText("Up next").waitFor();
ok((await page.locator(".score[aria-live] .num").innerText()) === "700", "fresh score 700");
await page.getByRole("textbox", { name: "Commitment", exact: true }).fill("Walk the dog for 10 minutes");
await page.getByRole("button", { name: "Add promise" }).click();
await page.getByText("Walk the dog for 10 minutes").first().waitFor();
await page.getByRole("button", { name: "Done", exact: true }).first().click();
await page.waitForFunction(() => document.querySelector(".score[aria-live] .num")?.textContent === "710");
ok(true, "complete -> 710 in UI");
await page.reload(); await page.getByText("Up next").waitFor();
await page.waitForFunction(() => document.querySelector(".score[aria-live] .num")?.textContent === "710");
ok(true, "score persists after reload");
await page.getByRole("textbox", { name: "Commitment", exact: true }).fill("Read 5 pages");
await page.getByRole("button", { name: "Add promise" }).click();
await page.getByRole("button", { name: "Missed" }).first().click();
await page.waitForFunction(() => document.querySelector(".score[aria-live] .num")?.textContent === "695");
ok(true, "missed -> 695 in UI");
await page.screenshot({ path: `${shots}/2-dashboard-mobile.png`, fullPage: true });

// Shared circle + invite + second browser joins
await page.getByLabel("New circle name").fill("Demo Club");
await page.getByRole("button", { name: "Create circle" }).click();
await page.getByRole("button", { name: /Copy invite link/ }).waitFor();
const token = await page.evaluate(async () => {
  const raw = Object.keys(localStorage).find((k) => k.includes("auth-token"));
  const s = JSON.parse(localStorage.getItem(raw));
  const r = await fetch(`${location.origin}`); void r;
  return s ? "ok" : null;
});
ok(token === "ok", "session stored on device");
await page.getByRole("textbox", { name: "Commitment", exact: true }).fill("Stretch for 5 minutes");
await page.getByRole("button", { name: "Add promise" }).click();
await page.getByText("Stretch for 5 minutes").waitFor();
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const pb = await ctxB.newPage();
pb.on("pageerror", (e) => errors.push("B: " + e.message));
// Grab invite link via clipboard fallback: read select value & token from DB through page A's client
const invite = await page.evaluate(async () => {
  const sel = document.querySelector('select[aria-label="Choose circle"]');
  return sel?.value;
});
ok(!!invite, "circle selected after create");
const inviteUrl = await page.evaluate(async () => {
  try { await navigator.clipboard.writeText(""); } catch {}
  return null;
});
void inviteUrl;
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: U });
await page.getByRole("button", { name: /Copy invite link/ }).click();
let link = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
if (!link) link = await page.locator(".notice").filter({ hasText: "/join/" }).first().innerText();
ok(link.includes("/join/"), "invite link available");
await pb.goto(link);
await pb.getByRole("button", { name: "Join circle" }).click();
await pb.waitForURL("**/app"); await pb.getByText("Stretch for 5 minutes").waitFor();
ok(true, "second browser joined and sees circle commitment");
await pb.screenshot({ path: `${shots}/3-friend-desktop.png`, fullPage: true });
ok((await pb.locator(".person").count()) >= 2, "leaderboard shows 2 members");
// Realtime: A completes, B should update without reload
await page.getByRole("button", { name: "Done", exact: true }).first().click();
try { await pb.getByText("Self-reported").first().waitFor({ timeout: 8000 }); ok(true, "realtime update reached second browser"); }
catch { ok(false, "realtime update reached second browser (manual refresh still works)"); }
ok(errors.length === 0, "no browser console errors" + (errors.length ? ": " + errors.join(" | ") : ""));
await browser.close();
