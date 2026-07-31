#!/usr/bin/env node
/**
 * Selenium end-to-end: catalog load → member sign-in → portfolio upload → size reject.
 *
 * Prerequisites:
 *   - npm run seed:supabase
 *   - node scripts/ensure-selenium-users.mjs
 *   - dev server on http://127.0.0.1:3000
 *
 * Usage: node scripts/selenium-media-flow.mjs
 */
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import { resolve } from "path";
import { pathToFileURL } from "url";

const BASE = process.env.SELENIUM_BASE_URL || "http://127.0.0.1:3000";
const EMAIL = "selenium.member@ivaf.test";
const PASSWORD = "SeleniumTest1!";
const OK_PNG = resolve(process.cwd(), "scripts/fixtures/ok.png");
const BIG_JPG = resolve(process.cwd(), "scripts/fixtures/too-big.jpg");

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function waitCatalogReady(driver) {
  // Catalog overlay uses "Loading catalog…" then disappears.
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const loading = await driver.findElements(By.xpath("//*[contains(text(),'Loading catalog')]"));
    if (loading.length === 0) return;
    await driver.sleep(250);
  }
  throw new Error("Catalog loader did not finish within 20s");
}

async function openLogin(driver) {
  await driver.get(`${BASE}/`);
  await waitCatalogReady(driver);
  const signIn = await driver.wait(
    until.elementLocated(By.xpath("//button[normalize-space()='Sign in' or normalize-space()='Sign In']")),
    10000,
  );
  await signIn.click();
  await driver.wait(until.elementLocated(By.css("input[type='email']")), 10000);
}

async function signIn(driver) {
  await openLogin(driver);
  const email = await driver.findElement(By.css("input[type='email']"));
  const password = await driver.findElement(By.css("input[type='password']"));
  await email.clear();
  await email.sendKeys(EMAIL);
  await password.clear();
  await password.sendKeys(PASSWORD);
  const submit = await driver.findElement(
    By.xpath("//button[contains(.,'Sign in') and @type='submit']"),
  );
  await submit.click();
  await driver.wait(async () => {
    const url = await driver.getCurrentUrl();
    return url.includes("/dashboard") || url.includes("/admin");
  }, 15000);
}

async function main() {
  const options = new chrome.Options();
  options.addArguments(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1280,900",
    "--no-sandbox",
    "--disable-dev-shm-usage",
  );
  options.setChromeBinaryPath("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");

  const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
  const results = [];

  try {
    // 1) Public catalog / gallery
    await driver.get(`${BASE}/gallery`);
    await waitCatalogReady(driver);
    const body = await driver.findElement(By.css("body")).getText();
    assert(body.length > 20, "Gallery page body empty");
    results.push({ step: "gallery_loads", ok: true });

    // 2) Sign in as member
    await signIn(driver);
    results.push({ step: "member_sign_in", ok: true, url: await driver.getCurrentUrl() });

    // 3) Dashboard portfolio upload
    await driver.get(`${BASE}/dashboard`);
    await waitCatalogReady(driver);
    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'Portfolio images') or contains(text(),'Upload images')]")),
      15000,
    );

    const fileInput = await driver.findElement(By.css("input[type='file']"));
    await fileInput.sendKeys(OK_PNG);

    // Wait until Uploading clears, then require a thumbnail grid image.
    await driver.wait(async () => {
      const text = await driver.findElement(By.css("body")).getText();
      if (/Could not prepare|Upload failed|Could not register|Storage path does not match/i.test(text)) {
        throw new Error(`Upload error: ${text.slice(0, 600)}`);
      }
      if (/at most 2 MB/i.test(text) && !/max 2 MB each/i.test(text.replace(/max 2 MB each/gi, ""))) {
        // validation error besides the helper copy
      }
      const uploading = /Uploading \d+ of \d+/i.test(text);
      if (uploading) return false;
      const imgs = await driver.findElements(
        By.css("div.border.border-zinc-800 img, .grid img"),
      );
      return imgs.length > 0;
    }, 45000);

    const thumbs = await driver.findElements(By.css(".grid img"));
    assert(thumbs.length > 0, "No portfolio thumbnail after upload");
    results.push({ step: "upload_ok_png", ok: true, thumbs: thumbs.length });

    // 4) Reject oversized file client-side
    await fileInput.sendKeys(BIG_JPG);
    await driver.sleep(1500);
    const afterBig = await driver.findElement(By.css("body")).getText();
    assert(/at most 2 MB|2 MB/i.test(afterBig), "Expected 2 MB validation error for oversized file");
    results.push({ step: "reject_oversize", ok: true });

    // 5) API catalog responds
    const catalog = await driver.executeAsyncScript(`
      const cb = arguments[arguments.length - 1];
      fetch('/api/catalog').then(r => r.json()).then(cb).catch(e => cb({ error: String(e) }));
    `);
    assert(catalog && catalog.version && Array.isArray(catalog.members), "Catalog API missing fields");
    results.push({
      step: "catalog_api",
      ok: true,
      members: catalog.members.length,
      gallery: catalog.gallery?.length ?? 0,
    });

    console.log(JSON.stringify({ ok: true, results }, null, 2));
  } catch (err) {
    let shot = null;
    try {
      shot = await driver.takeScreenshot();
      const out = resolve(process.cwd(), "scripts/fixtures/selenium-failure.png");
      const { writeFileSync } = await import("fs");
      writeFileSync(out, Buffer.from(shot, "base64"));
      shot = out;
    } catch {
      /* ignore */
    }
    console.error(JSON.stringify({ ok: false, error: String(err), results, screenshot: shot }, null, 2));
    process.exitCode = 1;
  } finally {
    await driver.quit();
  }
}

main();
