import { chromium } from "playwright-core";
const U = process.argv[2]; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch({ channel: "chrome", headless: true }); const errs = [];
for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
  const p = await (await b.newContext({ viewport: vp })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(U, { waitUntil: "networkidle" });
  for (let y = 0; y < 12000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(60); }
  await p.waitForTimeout(1500);
  const feedY = await p.locator(".live").boundingBox(), faqY = await p.locator(".faq").boundingBox(), ctaY = await p.locator(".final-cta").boundingBox();
  ok(feedY.y > faqY.y && feedY.y < ctaY.y, `${vp.width}px: feed between FAQ and final CTA`);
  ok(await p.locator(".live-list li").count() > 0, `${vp.width}px: feed has rows`);
  await p.screenshot({ path: `/private/tmp/claude-501/s/244550419359/scratchpad/pw/bottom-${vp.width}.png`, fullPage: true });
}
ok(errs.length === 0, "no page errors"); await b.close();
