import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { chromium } from "playwright-core";

const app = process.argv[2];
assert.ok(app === "web" || app === "miniapp", "Usage: node scripts/smoke.mjs web|miniapp");
const web = app === "web";
const root = resolve("apps", app, web ? "dist" : "dist-h5");
const base = web ? (process.env.PUBLIC_BASE_PATH || "/").replace(/\/?$/, "/") : "/";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, locale: "zh-CN" });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  // Exercise the production files without starting a server or contacting the deployed site.
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    const path = resolve(root, url.pathname.slice(base.length) || ".");
    if (
      url.hostname !== "vcti.test" ||
      !url.pathname.startsWith(base) ||
      (path !== root && !path.startsWith(root + sep))
    ) {
      errors.push(url.href);
      return route.abort();
    }
    try {
      await route.fulfill({
        path: url.pathname.endsWith("/") ? resolve(path, "index.html") : path,
      });
    } catch {
      errors.push(url.pathname);
      await route.fulfill({ status: 404 });
    }
  });

  const start = page.locator(web ? "astro-island:not([ssr]) .intro .primary" : ".intro .start");
  const prompt = page.locator(web ? ".question h1" : ".question .prompt");
  const scale = page.locator(web ? ".scale button" : ".scale .target");
  const scenario = page.locator(web ? ".options button" : ".options .option");
  const finish = page.locator(web ? ".quiz-nav .primary" : ".controls .primary");

  await page.goto(`https://vcti.test${base}`);
  await start.waitFor();
  assert.match(await start.innerText(), /开始测试/);
  await page.locator(web ? "img.scene" : ".scene img").evaluate((image) => image.decode());
  await start.click();
  await scale.first().click();
  await page.getByText("02", { exact: true }).first().waitFor();
  const question = await prompt.innerText();
  await page.reload();
  await page
    .getByText(/继续测试/)
    .first()
    .click();
  assert.equal(await prompt.innerText(), question);
  for (let i = 2; i <= 20; i++) {
    const choice = i % 5 === 0;
    const options = choice ? scenario : scale;
    await options.first().waitFor();
    assert.equal(await options.count(), choice ? 4 : 7);
    if (i === 20)
      assert.equal(await finish.evaluate((node) => node.hasAttribute("disabled")), true);
    // Keep distinct deliberate taps outside the quiz's double-tap guard.
    await options.nth(1).click({ delay: 230 });
  }

  await finish.click();
  const metrics = page.locator(".breakdown .metric");
  await metrics.first().waitFor();
  assert.equal(await metrics.count(), 4);
  assert.match(page.url(), /[?&]code=[A-Z]+/);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    true
  );
  const download = page.waitForEvent("download", { timeout: 30000 });
  await page.getByText("保存结果图", { exact: true }).first().click();
  const bytes = await readFile(await (await download).path());
  assert.equal(bytes.toString("ascii", 1, 4), "PNG");
  assert.ok(bytes.readUInt32BE(16) >= 1000 && bytes.readUInt32BE(20) >= 1400);
  assert.deepEqual(errors, []);
  console.log(`${app} passed · render, restore, quiz, report, PNG export`);
} finally {
  await browser.close();
}
