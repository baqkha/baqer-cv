const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const home =
  process.env.PORTFOLIO_URL ||
  pathToFileURL(path.resolve(__dirname, "../index.html")).href;
async function audit(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 860 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const snapshot = async (label) => {
    if (process.env.SNAPSHOTS)
      await page.screenshot({
        path: path.join(process.env.SNAPSHOTS, width + "-" + label + ".png"),
      });
  };
  await page.goto(home + "#projekt");
  const cards = page.locator(".project-card h3 a");
  assert.equal(await cards.count(), 6);
  await page.waitForTimeout(300);
  await snapshot("projects");
  for (let i = 0; i < (await cards.count()); i++) {
    if (!(await cards.nth(i).isVisible()))
      await page.locator("#more-projects").click();
    const title = await cards.nth(i).innerText();
    const target = await cards.nth(i).getAttribute("href");
    await cards.nth(i).click();
    await page.waitForURL((url) => url.pathname.endsWith("/" + target.replace(/\.html$/, "")) || url.pathname.endsWith("/" + target));
    assert.equal(await page.locator("h1").innerText(), title);
    if (!i) await snapshot("case");
    if (i === 5) await snapshot("mamn50");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    for (const image of await page.locator(".enlarge").all()) {
      await image.click();
      await page.locator("dialog[open] img").evaluate((img) => img.decode());
      await page.keyboard.press("Escape");
    }
    const report = page.locator("details");
    const code = await report.getAttribute("data-code");
    const pages = Number(await report.getAttribute("data-pages"));
    assert.ok(
      (await page.locator(".pdf-link").getAttribute("href")).endsWith(
        code + ".pdf",
      ),
    );
    if (code === "MAMN50") {
      assert.equal(pages, 41);
      assert.equal(
        await report.locator("summary").innerText(),
        "Visa presentationen",
      );
    }
    await page.locator("summary").click();
    if (width >= 900 && home.startsWith("http")) {
      await page.waitForSelector("iframe");
      await page.waitForTimeout(650);
      if (!i || code === "MAMN50") {
        await page.locator("iframe").scrollIntoViewIfNeeded();
        await snapshot(code + "-pdf");
      }
      await page.getByText("Byt till sidvisning").click();
    }
    const img = page.locator(".paper img[src]");
    await img.waitFor().catch(async (err) => {
      console.log(await report.evaluate((el) => el.outerHTML.slice(0, 600)));
      throw err;
    });
    await img.evaluate((el) => el.decode());
    if (i === 0) {
      const fullscreen = page.locator(".fullscreen");
      if (await fullscreen.isVisible()) {
        await fullscreen.click();
        await page.waitForFunction(() => !!document.fullscreenElement);
        await fullscreen.click();
        await page.waitForFunction(() => !document.fullscreenElement);
      }
      await page.locator(".paper").press("ArrowRight");
      assert.equal(await page.locator("select").inputValue(), "2");
      await page.locator(".paper").press("ArrowLeft");
    }
    await page.locator(".next").click();
    assert.equal(await page.locator("select").inputValue(), "2");
    await page.selectOption("select", String(pages));
    await img.evaluate((el) => el.decode());
    assert.ok(await page.locator(".next").isDisabled());
    await page.locator(".zoom").click();
    assert.ok(
      await page
        .locator(".paper")
        .evaluate((el) => el.scrollWidth > el.clientWidth),
    );
    await page.locator(".prev").click();
    await page.locator('header a[href*="#projekt-"]').click();
    await page.waitForURL((url) => url.hash.startsWith("#projekt-"));
    console.log(width, code, pages);
  }
  assert.deepEqual(errors, []);
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all([390, 1280].map((width) => audit(browser, width)));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
