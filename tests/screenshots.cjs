// Regenerate README screenshots using synthetic data only.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const dir = path.join(__dirname, "..", "screenshots");
const demo =
  "Aspirin and ibuprofen were studied in patients with rheumatoid arthritis. Metformin was evaluated in patients with type 2 diabetes. Cisplatin exposure was associated with nephrotoxicity and hearing loss.";
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 970 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      locale: "en-US",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(18000);
    const click = (id) => p.locator(id).first().click();
    const shot = async (name, target) => {
      if (target)
        await p
          .locator(target)
          .first()
          .evaluate((e) =>
            window.scrollTo(
              0,
              window.scrollY + e.getBoundingClientRect().top - 94,
            ),
          );
      else await p.evaluate(() => scrollTo(0, 0));
      await p.mouse.move(1, 1);
      await p.waitForTimeout(450);
      await p.screenshot({
        path: path.join(dir, name + ".png"),
        animations: "disabled",
      });
    };
    const go = async (id) => {
      await p.evaluate((s) => (location.hash = s), id);
      await p.waitForSelector("#" + id + ":visible");
      await p.waitForTimeout(260);
    };
    await p.goto(process.env.NM_URL || "http://127.0.0.1:8148/");
    await p.evaluate(() => document.fonts.ready);
    await shot("overview");
    await click("#theme");
    await click("#language");
    await shot("research-light");
    await click("#language");
    await click("#theme");
    await go("analysis");
    await p.fill("#source", demo);
    await shot("analysis-studio");
    await click("#run");
    await p.waitForSelector("#annotation button", { timeout: 90000 });
    await shot("entity-explorer");
    await p.locator("#network").scrollIntoViewIfNeeded();
    await p.waitForSelector(".globe");
    await click("#matches button");
    await shot("entity-atlas", "#explore .grid");
    await go("analytics");
    await shot("model-comparison");
    await shot("agreement-matrix", "#analytics .stack > div:nth-child(3)");
    await click('[data-action="probe"]');
    await p.waitForFunction(
      () => !document.body.classList.contains("busy"),
      null,
      { timeout: 90000 },
    );
    assert.equal(await p.locator("#influence tbody tr").count(), 8);
    await shot("sensitivity", ".panel:has(> #influence)");
    await shot("benchmarks", ".panel:has(> #benchmarkData)");
    await go("inventory-page");
    await click('[data-action="split"][data-value="2"]');
    await p.waitForSelector("#corpusRows table");
    await shot("inventory");
    await shot("annotations", ".panel:has(> .cloud)");
    await go("analysis");
    await click('[data-action="tool"][data-value="2"]');
    await p.fill(
      "#pair0",
      "Aspirin and ibuprofen were studied in patients with rheumatoid arthritis.",
    );
    await click('[data-action="compareRun"]');
    await p.waitForSelector("#pairResult .quote");
    await shot("comparison", "#workspaceModes");
    await p.setViewportSize({ width: 390, height: 844 });
    await go("overview");
    await shot("mobile");
    assert.deepEqual(errors, []);
    console.log("Screenshots saved in", dir);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
