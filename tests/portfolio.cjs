const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const url =
  process.env.PORTFOLIO_URL ||
  pathToFileURL(path.resolve(__dirname, "../index.html")).href;

async function audit(browser, width) {
  const mobile = width <= 740;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 900 },
    reducedMotion: width === 1440 ? "no-preference" : "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => errors.push(r.url()));
  await page.goto(url);
  await page.waitForTimeout(1400);
  const snapshot = (label) =>
    process.env.SNAPSHOTS &&
    page.screenshot({
      path: path.join(process.env.SNAPSHOTS, width + "-" + label + ".png"),
    });
  await snapshot("intro");
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  assert.ok(
    await page.locator(".portrait img").evaluate((img) => img.naturalWidth > 0),
  );
  assert.equal(
    await page
      .locator("h1")
      .evaluate((el) => getComputedStyle(el).animationName),
    width === 1440 ? "rise" : "none",
  );
  await page.emulateMedia({ media: "print" });
  const hidden = await page
    .locator("article,details,#kontakt a")
    .evaluateAll(
      (nodes) =>
        nodes.filter((n) => getComputedStyle(n).opacity === "0").length,
    );
  assert.equal(hidden, 0, "Print must show all items before scrolling");
  await page.emulateMedia({ media: "screen" });
  const menu = page.locator("header button");
  if (mobile) {
    await menu.click();
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
  }
  for (const id of [
    "kompetenser",
    "projekt",
    "erfarenhet",
    "utbildning",
    "kontakt",
  ]) {
    if (mobile) await menu.click();
    await page.locator('nav a[href="#' + id + '"]').click();
    await page.waitForTimeout(width === 1440 ? 1650 : 100);
    assert.equal(new URL(page.url()).hash, "#" + id);
    const section = page.locator("#" + id);
    const top = (await section.locator("h2").boundingBox()).y;
    assert.ok(
      top >= (await page.locator("header").boundingBox()).height - 1 &&
        top < 820,
      id + " top " + top,
    );
    await snapshot(id);
    if (id === "projekt") {
      assert.equal(await section.locator("article").count(), 8);
      const sites = section.locator(".web-projects a");
      assert.deepEqual(
        await sites.evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
        ["projekt/leadnavet.html", "projekt/autopaint-halmstad.html"],
      );
      assert.equal(await section.locator(".web-projects b").filter({ hasText: /2026/ }).count(), 2);
    }
    if (id === "erfarenhet") {
      const older = section.locator("details").nth(2);
      await older.locator("summary").press("Enter");
      assert.ok(await older.evaluate((el) => el.open));
    }
  }
  assert.deepEqual(
    await page
      .locator("#kontakt a")
      .evaluateAll((links) => links.map((a) => a.href)),
    [
      "mailto:baqerk@icloud.com",
      "https://www.linkedin.com/in/baqer-khafaja/",
      "https://github.com/baqkha",
    ],
  );
  await page.locator("footer a").click();
  assert.equal(new URL(page.url()).hash, "#start");
  assert.deepEqual(errors, []);
  console.log(width, "passed; invisible print elements:", hidden);
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all(
      [320, 390, 768, 1024, 1440].map((w) => audit(browser, w)),
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
