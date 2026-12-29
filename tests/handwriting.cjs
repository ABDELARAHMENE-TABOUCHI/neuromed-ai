// Smoke test for the public SimpleHTR fixtures, not a dataset evaluation.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const samples = [
  ["word", "word"],
  ["line", "or work on line level"],
];
const base = (process.env.NM_URL || "http://127.0.0.1:8148").replace(/\/$/, "");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(180000);
    await p.goto(base + "/#analysis", { waitUntil: "domcontentloaded" });
    assert.match(await p.locator("body").innerText(), /Analysis Studio/);
    await p.selectOption("#ocr", "hand");
    for (const [name, expected] of samples) {
      const fixture = await p.request.get(
        "https://raw.githubusercontent.com/githubharald/SimpleHTR/master/data/" +
          name +
          ".png",
      );
      assert.ok(fixture.ok());
      const response = p.waitForResponse((r) => r.url() === base + "/ocr");
      await p.setInputFiles("#file", {
        name: name + ".png",
        mimeType: "image/png",
        buffer: await fixture.body(),
      });
      const res = await response;
      assert.equal(res.status(), 200, (await res.text()).slice(0, 200));
      await p.waitForFunction(() => !document.querySelector("#run").disabled);
      const actual = await p.inputValue("#source");
      console.log(
        name,
        JSON.stringify({ expected, actual, exact: actual === expected }),
      );
      assert.equal(actual, (await res.json()).text);
      assert.equal(
        actual
          .toLowerCase()
          .match(/[a-z]+/g)
          .join(" "),
        expected,
      );
    }
    const invalid = await p.request.post(base + "/ocr", {
      multipart: {
        file: {
          name: "bad.png",
          mimeType: "image/png",
          buffer: Buffer.from("not an image"),
        },
      },
    });
    assert.equal(invalid.status(), 400);
    await p.click("#run");
    await p.waitForSelector("#annotation");
    assert.equal(await p.locator("#explore .tabs button").count(), 4);
    console.log("OCR → editor → prediction OK. Invalid image rejected.");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 350));
  process.exitCode = 1;
});
