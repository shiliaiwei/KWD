import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const baseUrl = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const executablePath =
  process.env.BROWSER_PATH ||
  (process.platform === "win32"
    ? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
    : undefined);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  const response = await fetch(`${baseUrl}/road-signs.json`);
  assert.equal(response.status, 200);
  const signs = await response.json();
  assert.equal(signs.length, 247);
  assert.doesNotMatch(JSON.stringify(signs), /primary_image_url|https?:\/\//i);
  assert.equal(new Set(signs.map((sign) => sign.sign_metadata.sub_group)).size, 15);

  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await page.locator(".category-chip").first().waitFor();
    assert.equal(await page.locator(".sign-card").count(), 24);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false
    );
    assert.equal(await page.locator("html").getAttribute("lang"), "km");
    assert.equal(
      await page
        .locator('.site-footer a[href="https://www.kesararamwithdigital.tech/"]')
        .count(),
      1
    );
    assert.equal(await page.locator(".pagination").count(), 1);
    assert.equal(errors.length, 0);

    if (width === 390) {
      const firstCode = await page.locator(".sign-card .sign-code").first().innerText();
      await page.locator(".sign-card .save-button").first().click();
      await page.waitForFunction((code) => JSON.parse(localStorage.getItem("kwd-saved-signs") || "[]").includes(code), firstCode);
      await page.reload();
      await page.locator(".category-chip").first().waitFor();
      await page.getByRole("button", { name: "បង្ហាញសញ្ញាដែលបានរក្សាទុក" }).click();
      assert.equal(await page.locator(".sign-card").count(), 1);
      assert.equal(await page.locator(".sign-card .sign-code").innerText(), firstCode);
      await page.getByRole("button", { name: "បង្ហាញសញ្ញាទាំងអស់" }).click();

      await page.getByRole("button", { name: "2", exact: true }).click();
      assert.equal(await page.locator(".sign-card").count(), 24);

      await page.getByRole("button", { name: /សញ្ញាព្រមាន/ }).click();
      assert.match(await page.locator(".result-count").innerText(), /49/);

      await page.getByRole("button", { name: "បើកម៉ឺនុយ" }).click();
      await page.getByRole("button", { name: "ការកំណត់", exact: true }).last().click();
      assert.equal(await page.locator(".quick-action.is-settings").count(), 1);
      await page.getByRole("button", { name: "បង្ហាញអត្ថបទអង់គ្លេស" }).click();
      assert.equal(await page.locator("html.hide-english-names").count(), 1);
      await page.reload();
      await page.locator(".category-chip").first().waitFor();
      assert.equal(await page.locator("html.hide-english-names").count(), 1);

      await page.goto(`${baseUrl}/signs/pw03-r3-01/`);
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.evaluate(() => navigator.clipboard.writeText("sentinel"));
      await page.getByRole("button", { name: "ចម្លងអត្ថន័យ" }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "sentinel");
      assert.equal((await page.locator(".disclosure-content small[lang='en']").count()) > 0, true);
      assert.equal(await page.locator(".code-block").count(), 1);
      assert.equal(await page.locator(".raw-json").count(), 1);
      assert.equal((await page.locator(".raw-json .code-key").count()) > 0, true);
      const stop = signs.find((sign) => sign.sign_metadata.topic_code === "PW03-R3-01");
      assert.deepEqual(JSON.parse(await page.locator(".raw-json").textContent()), stop);
      assert.equal(await page.locator(".code-block").textContent(), stop.master_video_prompt);
      const image = await page.locator(".detail-visual img").getAttribute("src");
      assert.ok(image.endsWith("/" + stop.sign_metadata.media.primary_image_code));
      assert.equal(await page.locator('script[type="application/ld+json"]').count(), 1);

      const production = page.locator(".resource-card").last();
      assert.equal(stop.cast.instructor, null);
      assert.equal(await production.getByText("អ្នកណែនាំ").count(), 0);
      const policeScene = signs.find(({ cast }) =>
        cast.instructor?.role === "Traffic police officer" &&
        cast.supporting_children.length >= 2 && cast.animals.length > 0
      );
      assert.ok(policeScene);
      await page.goto(`${baseUrl}/signs/${policeScene.sign_metadata.topic_code.toLowerCase()}/`);
      await page.locator(".resource-card").last().waitFor();
      const { instructor, child, supporting_children, animals } = policeScene.cast;
      assert.deepEqual(await production.locator("dd").allTextContents(), [
        instructor.name,
        [child, ...supporting_children].map(({ name }) => name).join(", "),
        animals.map(({ name }) => name).join(", "),
        policeScene.environment.name,
      ]);
      assert.deepEqual(await page.locator(".speaker-name").allTextContents(),
        policeScene.synchronized_dialogue_script.lines.map(({ speaker }) => speaker)
      );
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.equal(errors.length, 0);

      await page.goto(`${baseUrl}/privacy/`);
      assert.match(await page.locator("h1").innerText(), /ឯកជនភាព/);
    }
    await page.close();
  }
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(`${baseUrl}/signs/pw03-r3-01/`);
  assert.equal(await staticPage.locator("h1").count(), 1);
  assert.equal(await staticPage.locator('script[type="application/ld+json"]').count(), 1);
  assert.equal((await staticPage.locator(".raw-json .code-key").count()) > 0, true);
  await staticPage.close();
  console.log(`Smoke checks passed for ${baseUrl}`);
} finally {
  await browser.close();
}
