const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--no-proxy-server"],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 0.6,
    });
    const errors = [];
    p.on("pageerror", (e) => {
      console.log("ERROR", e.message.slice(0, 200), e.stack?.slice(0, 280));
      errors.push(e);
    });
    p.setDefaultTimeout(5000);
    const go = async (id) => {
      await p.evaluate((k) => (location.hash = k), id);
      await p.waitForSelector("#" + id + ":visible");
      await p.waitForTimeout(100);
    };
    const shot = async (n) => {
      await p.waitForTimeout(510);
      await p.screenshot({
        path: require("path").resolve("../nm-" + n + ".jpg"),
        quality: 91,
      });
    };
    await p.goto(process.env.NM_URL || "http://127.0.0.1:8148/");
    await shot("dark");
    await p.click("#scan");
    await shot("wire");
    await p.click("#scan");
    await p.click("#theme");
    await shot("light");
    await p.click("#theme");
    await p.click("#try");
    await p.waitForSelector("#network");
    await shot("explore");
    await p.click("#annotation button");
    assert.match(await p.innerText("#context"), /Aspirin/);
    await go("analysis");
    await p.click("#samples button");
    await shot("studio");
    await p.click("#run");
    await p.waitForSelector("#explore:visible");
    console.log("run", await p.innerText("#stats"));
    await p.click("[data-action=dimension]");
    await p.click('#explore [data-action=model][data-value="3"]');
    await p.fill("#explore input", "aspirin");
    assert.match(await p.innerText("#stats"), /1/);
    await p.fill("#explore input", "");
    await go("analytics");
    await shot("analytics");
    assert.match(await p.innerText("#benchmarkData"), /83\.37%/);
    await p.click('[data-action=benchmark][data-value="1"]');
    assert.match(await p.innerText("#benchmarkData"), /82\.45%/);
    await p.click('[data-action=benchmark][data-value="0"]');
    await shot("benchmarks");
    await p.click("[data-action=challenge]");
    await p.waitForSelector("#labResults table");
    console.log("robust ok");
    await p.click('[data-action=testMode][data-value="1"]');
    await p.click("[data-action=challenge]");
    await p.waitForFunction(() =>
      document
        .querySelector("#labResults")
        .textContent.includes("Word removal"),
    );
    await p.evaluate(() => {
      window.print = () => {};
    });
    await p.click("#analytics [data-action=print]");
    assert.match(await p.textContent("#printout"), /Aspirin/);
    await p.emulateMedia({ media: "print" });
    await p.setViewportSize({ width: 700, height: 970 });
    await shot("report");
    await p.pdf({ path: "../nm-report.pdf" });
    await p.emulateMedia({ media: "screen" });
    await p.setViewportSize({ width: 1440, height: 900 });
    await go("inventory-page");
    await p.click('[data-action=split][data-value="2"]');
    await shot("dataset");
    for (const theme of ["dark", "light"]) {
      if (theme === "light") await p.click("#theme");
      for (const width of [320, 390, 768, 1024, 1440, 1920, 2560]) {
        await p.setViewportSize({ width, height: width > 1100 ? 900 : 844 });
        for (const k of [
          "overview",
          "analysis",
          "explore",
          "analytics",
          "inventory-page",
        ]) {
          await go(k);
          const overflow = await p.evaluate(() => [
            document.documentElement.scrollWidth - innerWidth,
            ...Array.from(document.querySelectorAll(".page:not([hidden]) *"))
              .filter(
                (x) =>
                  (x.getBoundingClientRect().right > innerWidth + 2 ||
                    x.getBoundingClientRect().left < -2) &&
                  !x.closest(".scroll,.tabs,.stage,.quote"),
              )
              .map((x) => x.id || x.className || x.tagName)
              .slice(0, 4),
          ]);
          assert.deepEqual(
            overflow,
            [0],
            theme + " " + width + " " + k + " " + overflow,
          );
          if (width === 390 && theme === "dark") await shot("mobile" + k);
        }
      }
    }
    assert.equal(errors.length, 0);
    console.log("done");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
