const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const { pathToFileURL } = require("node:url");
const home =
  process.env.PORTFOLIO_URL ||
  pathToFileURL(require("node:path").resolve(__dirname, "../index.html")).href;
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [360, 390, 320, 768, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 360 ? 740 : 900 },
        hasTouch: width < 600,
        isMobile: width < 600,
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(8000);
      // Verify the exact copied address without changing the system clipboard.
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", {
          value: {
            writeText: async (value) => {
              window.copiedAddress = value;
            },
          },
        });
      });
      await page.goto(home);
      await page.locator("#copy-email").click();
      assert.equal(
        await page.evaluate(() => window.copiedAddress),
        "baqerk@icloud.com",
      );
      assert.match(await page.locator("#copy-email").textContent(), /Kopierad/);
      await page.locator("footer a").click();
      const bounds = await page.locator(".actions").boundingBox();
      assert.ok(
        bounds.y + bounds.height <= page.viewportSize().height,
        "Both actions should fit on the first screen at " + width,
      );
      assert.equal(await page.locator("#kompetenser article a").count(), 3);
      assert.equal(await page.locator("nav a[href='#utbildning']").count(), 1);
      assert.equal(await page.locator("#utbildning article").count(), 2);
      await page.locator('.actions a[href="#projekt"]').click();
      if (width <= 740) {
        assert.equal(await page.locator(".project-card:visible").count(), 3);
        await page.locator("#more-projects").click();
      }
      const link = page.locator(".project-card h3 a").last();
      const slug = (await link.getAttribute("href"))
        .split("/")
        .pop()
        .split(".")[0];
      await link.click();
      await page.waitForURL((url) => url.pathname.replace(/\.html$/, "").endsWith("/" + slug));
      assert.equal(await page.locator("a[href^='mailto:']").count(), 1);
      await page.locator("header a[href*='#projekt-']").click();
      await page.waitForURL((url) => url.hash === "#projekt-" + slug);
      await page.waitForFunction(() => {
        const el = document.querySelector(location.hash + " h3");
        return (
          el &&
          el.getBoundingClientRect().top > 50 &&
          el.getBoundingClientRect().bottom < innerHeight
        );
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      console.log(width, "passed");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
