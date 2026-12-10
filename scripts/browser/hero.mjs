import { chromium } from "playwright-core";
const U = process.argv[3] || "http://localhost:3123", shots = process.argv[2];
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch({ channel: "chrome", headless: true }); const errs = [];
for (const [n, vp] of [["mobile", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 900 }]]) {
  const p = await (await b.newContext({ viewport: vp })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(U, { waitUntil: "networkidle" }); await p.waitForTimeout(1300);
  await p.getByRole("button", { name: "Kept +10" }).click(); await p.waitForTimeout(1100);
  ok((await p.locator(".hd .gauge-num").innerText()) === "710", `${n}: hero kept -> 710`);
  await p.getByRole("button", { name: "Flopped −15" }).click(); await p.waitForTimeout(1100);
  ok((await p.locator(".hd .gauge-num").innerText()) === "695", `${n}: hero flopped -> 695`);
  await p.screenshot({ path: `${shots}/hero-${n}.png` });
  for (let y = 0; y < 9000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(70); }
  await p.waitForTimeout(700); await p.screenshot({ path: `${shots}/full-${n}.png`, fullPage: true });
}
ok(errs.length === 0, "no page errors " + errs.join("|")); await b.close();
