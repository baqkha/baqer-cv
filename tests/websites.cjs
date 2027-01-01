const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const home = process.env.PORTFOLIO_URL ||
  pathToFileURL(path.resolve(__dirname, "../index.html")).href;
const projects = [
  ["leadnavet", "Leadnavet", "https://www.leadnavet.se/"],
  ["autopaint-halmstad", "Autopaint Halmstad", "https://www.autopainthalmstad.se/"],
];

async function check(browser, width, js = true) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    javaScriptEnabled: js,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(9500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => errors.push([r.url(), r.failure()?.errorText]));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(r.url()); });
  await page.route(/https?:\/\/[^/]*(leadnavet|autopainthalmstad)\.se\//, r => r.abort());
  await page.goto(home + "#projekt");
  for (const [slug, title, external] of projects) {
    const card = page.locator("#projekt-" + slug);
    await card.scrollIntoViewIfNeeded();
    await card.locator("img").evaluate(el => el.decode());
    await page.waitForLoadState("networkidle");
    await card.locator("a").click();
    assert.equal(await page.locator("h1").innerText(), title);
    assert.equal(await page.locator(".opening a").getAttribute("href"), external);
    // Wait for the deferred gallery script before counting visible screenshots.
    await page.waitForLoadState("domcontentloaded");
    if (js) await page.locator(".view-switch").first().waitFor();
    assert.equal(await page.locator("figure").count(), 5);
    assert.equal(await page.locator("figure:visible").count(), js ? 3 : 5);
    for (const group of await page.locator(".examples").all()) {
      for (const figure of await group.locator("figure").all()) {
        const name = await figure.getAttribute("data-view");
        if (js && await group.locator("button").count()) {
          const choice = group.getByRole("button", { name, exact: true });
          await choice.click();
          assert.equal(await choice.getAttribute("aria-pressed"), "true");
          assert.equal(await group.locator("figure:visible").count(), 1);
        }
        const img = figure.locator("img");
        await img.scrollIntoViewIfNeeded();
        await img.evaluate(el => el.decode());
        assert.ok(await img.evaluate(el => el.naturalWidth === Number(el.getAttribute("width")) &&
          el.naturalHeight === Number(el.getAttribute("height")) &&
          new URL(el.src).origin === location.origin && !!el.alt));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        if (js) {
          await figure.locator("a").click();
          const large = page.locator("dialog[open] img");
          await large.evaluate(el => el.decode());
          assert.equal(await large.getAttribute("alt"), await img.getAttribute("alt"));
          await page.keyboard.press("Escape");
        }
      }
    }
    await page.waitForLoadState("networkidle");
    await page.locator("header a[href*='#projekt-']").click();
    await page.waitForURL(url => url.hash === "#projekt-" + slug);
  }
  assert.deepEqual(errors, []);
  console.log(width, js ? "interactive" : "no JS", "both archives passed");
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all([check(browser, 320), check(browser, 768),
      check(browser, 1360), check(browser, 390, false)]);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
