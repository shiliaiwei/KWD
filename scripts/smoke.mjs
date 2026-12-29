import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const baseUrl = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const executablePath = process.env.BROWSER_PATH || (process.platform === "win32" ? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" : undefined);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  const response = await fetch(`${baseUrl}/road-signs.json`);
  assert.equal(response.status, 200);
  const signs = await response.json();
  assert.equal(signs.length, 247);
  assert.equal(new Set(signs.map((sign) => sign.sign_metadata.sub_group)).size, 15);

  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await page.locator(".sign-card").first().waitFor();
    assert.equal(await page.locator(".sign-card").count(), 24);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.locator("html").getAttribute("lang"), "km");
    assert.equal(await page.locator('.site-footer a[href="https://kesararamwithdigital.vercel.app/"]').count(), 1);
    assert.equal(errors.length, 0);

    if (width === 390) {
      await page.goto(`${baseUrl}/signs/pw03-r3-01/`);
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.getByRole("button", { name: "ចម្លងអត្ថន័យ" }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), signs.find((sign) => sign.sign_metadata.topic_code.toLowerCase() === "pw03-r3-01").sign_metadata.description_km);
      assert.equal(await page.locator(".disclosure-content small[lang='en']").count() > 0, true);
      await page.goto(baseUrl);
      await page.getByRole("button", { name: /សញ្ញាព្រមាន/ }).click();
      assert.match(await page.locator(".result-count").innerText(), /៤៩/);
      await page.goto(`${baseUrl}/signs/pw03-r3-01/`);
      assert.equal(await page.locator(".raw-json").count(), 1);
      assert.equal(await page.locator('script[type="application/ld+json"]').count(), 1);
      await page.goto(`${baseUrl}/privacy/`);
      assert.match(await page.locator("h1").innerText(), /ឯកជនភាព/);
    }
    await page.close();
  }
  console.log(`Smoke checks passed for ${baseUrl}`);
} finally {
  await browser.close();
}
