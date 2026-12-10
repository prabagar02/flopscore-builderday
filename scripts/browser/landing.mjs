import { chromium } from "playwright-core";
const U = process.argv[3] || "http://localhost:3123", shots = process.argv[2];
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
for (const [name, vp] of [["mobile", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 900 }]]) {
  const p = await (await b.newContext({ viewport: vp })).newPage();
  p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.goto(U); await p.waitForTimeout(1500);
  if (name === "mobile") {
    const sim = p.locator(".sim .gauge-num");
    await p.locator(".sim").scrollIntoViewIfNeeded();
    await p.getByRole("button", { name: "Kept" }).first().click(); await p.waitForTimeout(1200);
    ok((await sim.innerText()) === "710", "simulator kept -> 710");
    await p.getByRole("button", { name: "Flopped" }).first().click(); await p.waitForTimeout(1200);
    ok((await sim.innerText()) === "695", "simulator flopped -> 695");
    await p.getByRole("button", { name: /Reset demo/ }).click();
  }
  // scroll through to trigger reveals
  for (let y = 0; y < 9000; y += 500) { await p.mouse.wheel(0, 500); await p.waitForTimeout(80); }
  await p.waitForTimeout(800);
  ok(await p.locator(".live-list li").count() > 0 || await p.getByText("Be the first").count() > 0, `${name}: live feed rendered`);
  await p.screenshot({ path: `${shots}/landing-${name}.png`, fullPage: true });
}
ok(errors.length === 0, "no console errors " + errors.join(" | "));
await b.close();
