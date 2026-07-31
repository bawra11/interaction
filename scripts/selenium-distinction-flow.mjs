#!/usr/bin/env node
/**
 * Selenium E2E: distinction apply → admin Processed → Reject → reapply fee → Draft → Reapply → Processed.
 *
 * Prerequisites:
 *   - npm run seed:supabase
 *   - node scripts/ensure-selenium-users.mjs
 *   - dev server on http://127.0.0.1:3000
 *
 * Usage:
 *   node scripts/selenium-distinction-flow.mjs
 */
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import { writeFileSync } from "fs";
import { resolve } from "path";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  BASE,
  MEMBER_EMAIL,
  MEMBER_PASSWORD,
  OK_PNG,
  assert,
  chromeOptions,
  clickElement,
  findArticleByText,
  setInputValue,
  signInSession,
  signInUi,
  signOut,
  uploadPaymentSlip,
  waitCatalogReady,
} from "./lib/selenium-helpers.mjs";

const PATHWAY = process.env.SELENIUM_DISTINCTION_SLUG || "aivf";
const PATHWAY_NAME = process.env.SELENIUM_DISTINCTION_NAME || "AIVF";
const stamp = Date.now().toString(36);

async function fillFormLabel(driver, labelText, value) {
  const input = await driver.findElement(
    By.xpath(
      `//form[.//button[contains(.,'Submit application')]]//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${labelText.toLowerCase()}')]/following::*[self::input or self::textarea][1][not(@type='file')]`,
    ),
  );
  await setInputValue(driver, input, value);
}

async function waitUsernameAvailable(driver, timeoutMs = 15000) {
  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    return /Available · ivaf\.in\/members\//i.test(body);
  }, timeoutMs);
}

async function findMemberOpenApplication(driver) {
  const api = await driver.executeAsyncScript(`
    const done = arguments[arguments.length - 1];
    fetch('/api/admin/applications')
      .then(r => r.json().then(j => ({ status: r.status, j })))
      .then(done)
      .catch(e => done({ error: String(e) }));
  `);
  if (api?.error || api?.status >= 400) {
    throw new Error(`Applications API: ${JSON.stringify(api).slice(0, 400)}`);
  }
  const apps = api?.j?.applications ?? [];
  return (
    apps.find(
      (a) =>
        String(a.email || "").toLowerCase() === MEMBER_EMAIL.toLowerCase() &&
        ["draft", "applied", "processed", "rejected"].includes(a.status),
    ) || null
  );
}

async function submitApplication(driver) {
  const existing = await findMemberOpenApplication(driver);
  if (existing) {
    return {
      id: existing.id,
      url: `${BASE}/distinctions/success?id=${existing.id}`,
      email: MEMBER_EMAIL,
      pathway: existing.distinction_type_id || PATHWAY_NAME,
      resumed: true,
      status: existing.status,
    };
  }

  // Prefer AIVF; if an open application blocks it, fall through pathways.
  const pathways = [
    { slug: PATHWAY, name: PATHWAY_NAME },
    { slug: "fivf", name: "FIVF" },
    { slug: "mivf", name: "MIVF" },
  ];

  let lastError = null;
  for (const pathway of pathways) {
    try {
      await driver.get(`${BASE}/distinctions`);
      await waitCatalogReady(driver);
      const article = await findArticleByText(driver, pathway.name);
      assert(article, `Distinction pathway ${pathway.name} not found`);
      const apply = await article.findElement(By.xpath(".//button[contains(.,'Apply')]"));
      await clickElement(driver, apply);
      await driver.wait(
        until.elementLocated(By.xpath("//button[contains(.,'Submit application')]")),
        15000,
      );

      await fillFormLabel(driver, "Full name", "Selenium Member");
      await fillFormLabel(driver, "Email", MEMBER_EMAIL);
      await fillFormLabel(driver, "Phone", "9988776655");

      const usernameInput = await driver.findElement(
        By.css("form input[autocomplete='username'], form input[placeholder='bawra11']"),
      );
      const current = await usernameInput.getAttribute("value");
      if (!current) await setInputValue(driver, usernameInput, "selenium_member");

      await waitUsernameAvailable(driver);
      await uploadPaymentSlip(driver, "form");

      await driver.wait(async () => {
        const submit = await driver.findElement(By.xpath("//button[contains(.,'Submit application')]"));
        return !(await submit.getAttribute("disabled"));
      }, 15000);

      const submit = await driver.findElement(By.xpath("//button[contains(.,'Submit application')]"));
      await clickElement(driver, submit);

      await driver.wait(async () => {
        const url = await driver.getCurrentUrl();
        if (url.includes("/distinctions/success")) return true;
        const errors = await driver.findElements(By.css("form .text-red-400, form p.text-red-400"));
        for (const node of errors) {
          const text = (await node.getText()).trim();
          if (/already have an open/i.test(text)) {
            lastError = new Error(`Open application blocks ${pathway.name}`);
            return true;
          }
          if (/Submission failed|Something went wrong|rate limit/i.test(text)) {
            throw new Error(`Application error: ${text}`);
          }
        }
        return false;
      }, 30000);

      const url = await driver.getCurrentUrl();
      if (!url.includes("/distinctions/success")) {
        const close = await driver.findElements(
          By.css("button[aria-label='Close'], button[aria-label='close']"),
        );
        if (close.length) await clickElement(driver, close[0]);
        else {
          await driver.actions().sendKeys("\uE00C").perform();
        }
        await driver.sleep(400);
        continue;
      }

      const id = new URL(url).searchParams.get("id");
      assert(id, "Missing application id on success URL");
      return { id, url, email: MEMBER_EMAIL, pathway: pathway.name, status: "applied" };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }
  throw lastError || new Error("Could not submit a distinction application");
}

async function clickAppStatusFilter(driver, label) {
  await driver.wait(
    until.elementLocated(
      By.xpath("//*[@role='tablist' and @aria-label='Filter by application status']"),
    ),
    15000,
  );
  const btn = await driver.findElement(
    By.xpath(
      `//*[@role='tablist' and @aria-label='Filter by application status']//button[starts-with(normalize-space(.),'${label}')]`,
    ),
  );
  await clickElement(driver, btn);
  await driver.sleep(400);
}

async function waitAdminApplicationsReady(driver) {
  await driver.get(`${BASE}/admin/applications`);
  await waitCatalogReady(driver);
  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    if (/Checking access/i.test(body)) return false;
    if (/Admin only/i.test(body) && !/Filter by application status|All applications/i.test(body)) {
      throw new Error(`Admin applications access failed: ${body.slice(0, 400)}`);
    }
    const filters = await driver.findElements(
      By.xpath("//*[@role='tablist' and @aria-label='Filter by application status']"),
    );
    return filters.length > 0 && !/Loading…/.test(body);
  }, 30000);
}

async function adminMarkProcessed(driver, email) {
  await clickAppStatusFilter(driver, "Applied");
  let article = await findArticleByText(driver, email);
  assert(article, `Admin applications missing ${email}`);

  // Applied + pending slip auto-opens verify; otherwise open it.
  let mark = await article.findElements(By.xpath(".//button[contains(.,'Mark as Processed')]"));
  if (!mark.length) {
    const verifyBtns = await article.findElements(
      By.xpath(".//button[contains(.,'Verify payment') or contains(.,'Mark processed')]"),
    );
    if (verifyBtns.length) await clickElement(driver, verifyBtns[0]);
    await driver.wait(async () => {
      article = await findArticleByText(driver, email);
      if (!article) return false;
      mark = await article.findElements(By.xpath(".//button[contains(.,'Mark as Processed')]"));
      return mark.length > 0;
    }, 10000);
  }

  article = await findArticleByText(driver, email);
  assert(article, `Application card lost before Mark as Processed`);
  mark = await article.findElements(By.xpath(".//button[contains(.,'Mark as Processed')]"));
  assert(mark.length, "Mark as Processed button not found");
  await clickElement(driver, mark[0]);

  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    if (/Payment verified — application is Processed|application is Processed/i.test(body)) return true;
    const red = await driver.findElements(By.css(".text-red-400"));
    for (const node of red) {
      const text = (await node.getText()).trim();
      if (text) throw new Error(`Mark Processed failed: ${text}`);
    }
    return false;
  }, 20000);

  await clickAppStatusFilter(driver, "Processed");
  await driver.wait(async () => Boolean(await findArticleByText(driver, email)), 15000);
  const refreshed = await findArticleByText(driver, email);
  assert(refreshed, "Processed application missing from Processed filter");
  const text = await refreshed.getText();
  assert(/\bProcessed\b/i.test(text), `Expected Processed, got: ${text.slice(0, 300)}`);
  return true;
}

async function adminReject(driver, email) {
  await clickAppStatusFilter(driver, "Processed");
  let article = await findArticleByText(driver, email);
  assert(article, `Processed application missing for ${email}`);

  const reject = await article.findElement(By.xpath(".//button[normalize-space()='Reject']"));
  await clickElement(driver, reject);

  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    const red = await driver.findElements(By.css(".text-red-400"));
    for (const node of red) {
      const text = (await node.getText()).trim();
      if (text) throw new Error(`Reject failed: ${text}`);
    }
    // Stay on current filter briefly; then check Rejected.
    return true;
  }, 5000).catch(() => null);

  await clickAppStatusFilter(driver, "Rejected");
  await driver.wait(async () => {
    const card = await findArticleByText(driver, email);
    if (!card) return false;
    return /\bRejected\b/i.test(await card.getText());
  }, 20000);

  return true;
}

async function adminVerifyReapply(driver, email) {
  await clickAppStatusFilter(driver, "Rejected");
  let article = await findArticleByText(driver, email);
  assert(article, `Rejected application missing for ${email}`);

  // Prefer the confirmation CTA in the verify panel (not the status chip).
  let mark = await article.findElements(
    By.xpath(".//button[contains(.,'Verify reapply') and contains(.,'Draft')]"),
  );
  if (!mark.length) {
    const open = await article.findElements(By.xpath(".//button[contains(.,'Verify reapply fee')]"));
    if (open.length) await clickElement(driver, open[0]);
    article = await findArticleByText(driver, email);
    assert(article, `Rejected application lost after opening verify`);
    mark = await article.findElements(
      By.xpath(".//button[contains(.,'Verify reapply') and contains(.,'Draft')]"),
    );
  }
  assert(mark.length, "Verify reapply → Draft button not found");
  await clickElement(driver, mark[0]);

  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    if (/Reapply payment verified|returned to Draft/i.test(body)) return true;
    const red = await driver.findElements(By.css(".text-red-400"));
    for (const node of red) {
      const text = (await node.getText()).trim();
      if (text) throw new Error(`Verify reapply failed: ${text}`);
    }
    return false;
  }, 20000);

  await clickAppStatusFilter(driver, "Draft");
  await driver.wait(async () => Boolean(await findArticleByText(driver, email)), 15000);
  const refreshed = await findArticleByText(driver, email);
  assert(refreshed, "Draft application missing after reapply verify");
  const text = await refreshed.getText();
  assert(/\bDraft\b/i.test(text), `Expected Draft, got: ${text.slice(0, 300)}`);
  return true;
}

async function memberStartOrUploadReapply(driver) {
  await driver.get(`${BASE}/dashboard`);
  await waitCatalogReady(driver);

  await driver.wait(async () => {
    const tabs = await driver.findElements(
      By.xpath("//*[@role='tablist' and @aria-label='Submission status']//button"),
    );
    return tabs.length > 0;
  }, 20000);

  const appsTab = await driver.findElement(
    By.xpath("//*[@role='tablist' and @aria-label='Submission status']//button[contains(.,'Applications')]"),
  );
  await clickElement(driver, appsTab);

  await driver.wait(async () => {
    const api = await driver.executeAsyncScript(`
      const done = arguments[arguments.length - 1];
      fetch('/api/admin/applications')
        .then(r => r.json().then(j => ({ status: r.status, j })))
        .then(done)
        .catch(e => done({ error: String(e) }));
    `);
    if (api?.error || api?.status >= 400) {
      throw new Error(`Applications API: ${JSON.stringify(api).slice(0, 400)}`);
    }
    const apps = api?.j?.applications ?? [];
    const hit = apps.find(
      (a) =>
        String(a.email || "").toLowerCase() === MEMBER_EMAIL.toLowerCase() &&
        a.status === "rejected",
    );
    if (!hit) return false;
    const body = await driver.findElement(By.css("body")).getText();
    return /Rejected/i.test(body);
  }, 30000);

  await driver.executeScript("window.scrollTo(0, document.body.scrollHeight)");
  await driver.sleep(300);

  const startReapply = await driver.findElements(By.xpath("//button[normalize-space()='Start reapply']"));
  if (startReapply.length) {
    await clickElement(driver, startReapply[0]);
    await driver.wait(async () => {
      const body = await driver.findElement(By.css("body")).getText();
      return /Reapply started|press Reapply|\bDraft\b/i.test(body);
    }, 20000);
    return { mode: "start_reapply" };
  }

  const fileInputs = await driver.findElements(
    By.css("section[aria-label='Applications'] input[type='file']"),
  );
  assert(fileInputs.length > 0, "No reapply slip file input on rejected application");
  await fileInputs[0].sendKeys(OK_PNG);

  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    if (/Reapply slip uploaded/i.test(body)) return true;
    const red = await driver.findElements(By.css(".text-red-400"));
    for (const node of red) {
      const text = (await node.getText()).trim();
      if (text) throw new Error(`Reapply slip upload failed: ${text}`);
    }
    const api = await driver.executeAsyncScript(`
      const done = arguments[arguments.length - 1];
      fetch('/api/admin/applications')
        .then(r => r.json().then(j => ({ status: r.status, j })))
        .then(done)
        .catch(e => done({ error: String(e) }));
    `);
    const apps = api?.j?.applications ?? [];
    return Boolean(
      apps.find(
        (a) =>
          String(a.email || "").toLowerCase() === MEMBER_EMAIL.toLowerCase() &&
          a.status === "rejected" &&
          Boolean(a.payment_slip_url),
      ),
    );
  }, 45000);
  return { mode: "upload_slip" };
}

async function memberReapply(driver) {
  await driver.get(`${BASE}/dashboard`);
  await waitCatalogReady(driver);
  await driver.wait(until.elementLocated(By.xpath("//button[normalize-space()='Reapply']")), 20000);
  const btn = await driver.findElement(By.xpath("//button[normalize-space()='Reapply']"));
  await clickElement(driver, btn);
  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    return /Reapplied — status is now Processed|Processed/i.test(body);
  }, 20000);
}

async function adminAssertProcessed(driver, email) {
  await waitAdminApplicationsReady(driver);
  await clickAppStatusFilter(driver, "Processed");
  await driver.wait(async () => Boolean(await findArticleByText(driver, email)), 15000);
  const card = await findArticleByText(driver, email);
  assert(card, "Reapplied application not in Processed filter");
  const text = await card.getText();
  assert(/\bProcessed\b/i.test(text), `Expected Processed after reapply, got: ${text.slice(0, 300)}`);
}

async function main() {
  assert(ADMIN_PASSWORD, "Set SELENIUM_ADMIN_PASSWORD (or use selenium.admin@ivaf.test via ensure-selenium-users)");
  void PATHWAY; // reserved for future direct-slug open

  const driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(chromeOptions(Builder, chrome))
    .build();
  const results = [];

  try {
    await signInUi(driver, MEMBER_EMAIL, MEMBER_PASSWORD);
    results.push({ step: "member_sign_in", ok: true });

    const app = await submitApplication(driver);
    results.push({ step: "member_apply", ok: true, ...app });

    let status = app.status || "applied";

    if (status === "applied") {
      await signOut(driver);
      await signInSession(driver, ADMIN_EMAIL, ADMIN_PASSWORD);
      results.push({ step: "admin_sign_in", ok: true, email: ADMIN_EMAIL });
      await waitAdminApplicationsReady(driver);
      await adminMarkProcessed(driver, app.email);
      results.push({ step: "admin_mark_processed", ok: true });
      status = "processed";
    }

    if (status === "processed") {
      if (!(await driver.getCurrentUrl()).includes("/admin/applications")) {
        await signOut(driver);
        await signInSession(driver, ADMIN_EMAIL, ADMIN_PASSWORD);
        await waitAdminApplicationsReady(driver);
      }
      await adminReject(driver, app.email);
      results.push({ step: "admin_reject", ok: true });
      status = "rejected";
    }

    if (status === "rejected" || status === "draft") {
      await signOut(driver);
      await signInSession(driver, MEMBER_EMAIL, MEMBER_PASSWORD);

      if (status === "rejected") {
        const reapplyPrep = await memberStartOrUploadReapply(driver);
        results.push({ step: "member_reapply_prep", ok: true, ...reapplyPrep });

        if (reapplyPrep.mode === "upload_slip") {
          await signOut(driver);
          await signInSession(driver, ADMIN_EMAIL, ADMIN_PASSWORD);
          await waitAdminApplicationsReady(driver);
          await adminVerifyReapply(driver, app.email);
          results.push({ step: "admin_verify_reapply_draft", ok: true });

          await signOut(driver);
          await signInSession(driver, MEMBER_EMAIL, MEMBER_PASSWORD);
        }
      }

      await memberReapply(driver);
      results.push({ step: "member_reapply", ok: true });
    }

    await signOut(driver);
    await signInSession(driver, ADMIN_EMAIL, ADMIN_PASSWORD);
    await adminAssertProcessed(driver, app.email);
    results.push({ step: "admin_confirm_processed", ok: true });

    console.log(JSON.stringify({ ok: true, pathway: PATHWAY_NAME, results }, null, 2));
  } catch (err) {
    let shot = null;
    try {
      shot = resolve(process.cwd(), "scripts/fixtures/selenium-distinction-failure.png");
      writeFileSync(shot, Buffer.from(await driver.takeScreenshot(), "base64"));
    } catch {
      /* ignore */
    }
    console.error(
      JSON.stringify({ ok: false, error: String(err), results, screenshot: shot }, null, 2),
    );
    process.exitCode = 1;
  } finally {
    await driver.quit();
  }
}

main();
