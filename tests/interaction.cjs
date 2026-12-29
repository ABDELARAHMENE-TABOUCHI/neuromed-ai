const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const page = await b.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    page.setDefaultTimeout(6000);
    await page.goto(process.env.NM_URL || "http://127.0.0.1:8148/");
    await page.click("#menu");
    await page.click('a[href="#analysis"]');
    await page.click("#focus");
    await page.keyboard.press("Escape");
    await page.click("#history");
    await page.check("#remember");
    await page.click("#close");
    const text = "Aspirin, ibuprofen and aspirin. <b>\nIn asthma.";
    await page.setInputFiles("#file", {
      name: "example.txt",
      mimeType: "text/plain",
      buffer: Buffer.from(text),
    });
    await page.waitForFunction(() =>
      document.querySelector("#status").textContent.includes("Imported"),
    );
    await page.keyboard.press("Control+Enter");
    await page.waitForSelector("#annotation");
    assert.equal(await page.textContent("#annotation"), text);
    assert.equal(await page.locator("#annotation b").count(), 0);
    for (const fmt of ["csv", "json"]) {
      const [d] = await Promise.all([
        page.waitForEvent("download"),
        page.click("#explore [data-action=" + fmt + "]"),
      ]);
      assert.ok(d.suggestedFilename().endsWith(fmt));
    }
    await page.keyboard.press("Control+k");
    await page.fill("#find", "presentation");
    await page.keyboard.press("Enter");
    await page.click("#forward");
    await page.click("#exit");
    await page.click("#menu");
    await page.click('#nav a[href="#analysis"]');
    await page.click("#clear");
    await page.click("#history");
    await page.click("#saved button");
    assert.equal(await page.inputValue("#source"), text);
    await page.click("#history");
    await page.uncheck("#remember");
    await page.click("#close");
    assert.equal(
      await page.evaluate(() => localStorage.getItem("nm.history.v1")),
      null,
    );
    await page.fill("#source", "Aspirin. ".repeat(320));
    await page.click("#run");
    await page.waitForSelector("#annotation");
    assert.ok((await page.innerText("#explore")).includes("Truncated"));
    console.log("Mobile, history, shortcuts, downloads, truncation OK");
    await page.click("#menu");
    await page.click('#nav a[href="#analysis"]');
    const png = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 720;
      c.height = 140;
      let g = c.getContext("2d");
      g.fillStyle = "white";
      g.fillRect(0, 0, 720, 140);
      g.fillStyle = "black";
      g.font = "40px Arial";
      g.fillText("Aspirin and ibuprofen.", 35, 85);
      return c.toDataURL().split(",")[1];
    });
    await page.setInputFiles("#file", {
      name: "ocr.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
    await page.waitForFunction(
      () => !document.querySelector("#run").disabled,
      null,
      { timeout: 45000 },
    );
    console.log(
      "printed OCR:",
      await page.innerText("#status"),
      (await page.inputValue("#source")).slice(0, 40),
    );
    assert.match(await page.inputValue("#source"), /ibuprofen/i);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 420));
  process.exitCode = 1;
});
