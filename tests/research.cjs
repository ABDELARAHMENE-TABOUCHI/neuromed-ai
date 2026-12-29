const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 0.55,
    });
    p.setDefaultTimeout(9500);
    const errors = [];
    p.on("pageerror", (e) => {
      console.log("Error", e.stack?.slice(0, 260));
      errors.push(e);
    });
    p.on("console", (x) => {
      if (x.type() === "warning") console.log(x.text().slice(0, 85));
    });
    const click = (s) => p.locator(s).first().click();
    const action = (a, n) =>
      click(
        '[data-action="' +
          a +
          '"]' +
          (n === undefined ? "" : '[data-value="' + n + '"]') +
          ":visible",
      );
    const shot = async (n) => {
      await p.waitForTimeout(520);
      await p.screenshot({ path: "../nm-" + n + ".jpg", quality: 91 });
    };
    const go = async (id) => {
      await p.evaluate((k) => (location.hash = k), id);
      await p.waitForSelector("#" + id + ":visible");
      await p.waitForTimeout(200);
    };
    await p.goto(process.env.NM_URL || "http://127.0.0.1:8148/");
    await click("#language");
    await click("#compound");
    await shot("fr");
    await click("#tour");
    for (let i = 0; i < 5; i++) {
      await action("nextTour");
      await p.waitForTimeout(330);
    }
    await p.waitForSelector("#corpusRows table");
    await action("term");
    await action("openRow");
    await p.waitForSelector("dialog mark");
    await click("#close");
    await click("#corpusNext");
    await action("sort", 0);
    console.log("Tour, corpus OK");
    await go("analysis");
    await shot("frstudio");
    await action("tool", 1);
    await action("playRun");
    await p.waitForSelector("#experiment .quote");
    await p.check("#autoRun");
    await p.fill("#scratch", "Ibuprofen and aspirin for arthritis.");
    await p.waitForFunction(() =>
      document
        .getElementById("experiment")
        .textContent.includes("for arthritis."),
    );
    await action("tool", 2);
    await action("compareRun");
    await p.waitForSelector("#pairResult .quote");
    await shot("pair");
    await action("tool", 3);
    await action("batchExamples");
    await action("execute");
    await p.waitForFunction(
      () => document.querySelectorAll("[data-action=openJob]").length === 4,
    );
    await action("openJob", 0);
    await go("explore");
    await action("replay");
    await action("scrub", 2);
    await click("#close");
    await p.locator("#network").scrollIntoViewIfNeeded();
    await p.waitForTimeout(600);
    await p.waitForSelector("canvas.globe");
    await click("#matches button");
    await shot("three");
    console.log("Experiments, WebGL OK");
    await go("analytics");
    await action("probe");
    await p.waitForSelector("#influence table");
    await p.waitForFunction(() => !document.body.classList.contains("busy"));
    assert.equal(await p.locator("#influence tbody tr").count(), 8);
    await p.locator("#influence").scrollIntoViewIfNeeded();
    await shot("sensitivity");
    for (const width of [320, 390, 768, 960, 1120, 1280, 1920]) {
      await p.setViewportSize({ width, height: 850 });
      for (const k of [
        "overview",
        "analysis",
        "explore",
        "analytics",
        "inventory-page",
      ]) {
        await go(k);
        if (width === 390) await shot("frmobile" + k);
        if (k === "analysis")
          for (let i = 0; i < 4; i++) {
            await action("tool", i);
            assert.equal(
              await p.evaluate(
                () => document.documentElement.scrollWidth - innerWidth,
              ),
              0,
              "studio" + i + " " + width,
            );
          }
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          0,
          k + " " + width,
        );
      }
    }
    assert.equal(errors.length, 0);
    console.log("Research tests OK");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 540));
  process.exitCode = 1;
});
