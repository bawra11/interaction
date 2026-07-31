#!/usr/bin/env node
/**
 * Selenium E2E: program registration (signed-out + signed-in) → admin mark paid / cancel anytime.
 *
 * Prerequisites:
 *   - npm run seed:supabase
 *   - node scripts/ensure-selenium-users.mjs
 *   - dev server on http://127.0.0.1:3000
 *
 * Usage:
 *   node scripts/selenium-registration-flow.mjs
 *   SELENIUM_ADMIN_EMAIL=team@ivaf.in SELENIUM_ADMIN_PASSWORD='…' node scripts/selenium-registration-flow.mjs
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

const PROGRAM_PATH = process.env.SELENIUM_PROGRAM_PATH || "/courses/basic-photography";

const stamp = Date.now().toString(36);
const GUEST = {
  username: `selguest_${stamp}`.slice(0, 30),
  full_name: "Selenium Guest Registrant",
  email: `selenium.guest.${stamp}@ivaf.in`,
  phone: "9876543210",
  notes: `selenium signed-out ${stamp}`,
};

async function fillByLabel(driver, labelText, value) {
  const input = await driver.findElement(
    By.xpath(
      `//*[@id='register']//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${labelText.toLowerCase()}')]/following::input[1][not(@type='file')] | //*[@id='register']//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${labelText.toLowerCase()}')]/following::textarea[1]`,
    ),
  );
  await setInputValue(driver, input, value);
  return input;
}

async function openRegisterForm(driver) {
  await driver.get(`${BASE}${PROGRAM_PATH}`);
  await waitCatalogReady(driver);
  await driver.wait(until.elementLocated(By.id("register")), 15000);
  await driver.executeScript('document.getElementById("register")?.scrollIntoView({block:"center"})');
  await driver.wait(
    until.elementLocated(
      By.xpath("//button[contains(.,'Submit registration') or contains(.,'Confirm free registration')]"),
    ),
    15000,
  );
}

async function waitUsernameAvailable(driver, timeoutMs = 15000) {
  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    return /Available · ivaf\.in\/members\//i.test(body);
  }, timeoutMs);
}

async function submitRegistration(driver, { signedOut, person }) {
  await openRegisterForm(driver);

  if (signedOut) {
    const usernameInput = await driver.findElement(
      By.css("#register input[placeholder='your_username'], #register input[autocomplete='username']"),
    );
    await setInputValue(driver, usernameInput, person.username);
  }

  await fillByLabel(driver, "Full name", person.full_name);
  await fillByLabel(driver, "Email", person.email);
  await fillByLabel(driver, "Phone", person.phone);

  if (!signedOut) {
    const usernameInput = await driver.findElement(
      By.css("#register input[placeholder='your_username'], #register input[autocomplete='username']"),
    );
    const current = await usernameInput.getAttribute("value");
    if (!current) await setInputValue(driver, usernameInput, person.username);
  }

  const notes = await driver.findElements(
    By.xpath("//*[@id='register']//label[contains(.,'Notes')]/following::textarea[1]"),
  );
  if (notes.length) {
    await driver.executeScript(
      `
      const el = arguments[0];
      const value = arguments[1];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    `,
      notes[0],
      person.notes,
    );
  }

  const fileInputs = await driver.findElements(By.css("#register input[type='file']"));
  if (fileInputs.length) {
    await uploadPaymentSlip(driver, "#register");
  }

  await waitUsernameAvailable(driver);

  await driver.wait(async () => {
    const submit = await driver.findElement(
      By.xpath("//*[@id='register']//button[contains(.,'Submit registration') or contains(.,'Confirm free registration')]"),
    );
    return !(await submit.getAttribute("disabled"));
  }, 15000);

  const submit = await driver.findElement(
    By.xpath("//*[@id='register']//button[contains(.,'Submit registration') or contains(.,'Confirm free registration')]"),
  );
  await clickElement(driver, submit);

  await driver.wait(async () => {
    const url = await driver.getCurrentUrl();
    if (url.includes("/registration/success")) return true;
    const body = await driver.findElement(By.css("body")).getText();
    if (
      /Registration failed|Something went wrong|already uses this email|already taken|is invalid|Email address|rate limit/i.test(
        body,
      )
    ) {
      throw new Error(`Registration error: ${body.slice(0, 800)}`);
    }
    return false;
  }, 30000);

  const url = await driver.getCurrentUrl();
  const id = new URL(url).searchParams.get("id");
  assert(id, "Missing registration id on success URL");
  return { id, url, email: person.email, notes: person.notes };
}

async function clickStatusFilter(driver, label) {
  const btn = await driver.findElement(
    By.xpath(
      `//*[@role='group' and @aria-label='Filter by payment status']//button[starts-with(normalize-space(.),'${label}')]`,
    ),
  );
  await clickElement(driver, btn);
  await driver.sleep(400);
}

async function adminMarkPaid(driver, email) {
  const article = await findArticleByText(driver, email);
  assert(article, `Admin list missing registration for ${email}`);

  const verify = await article.findElement(By.xpath(".//button[contains(.,'Verify payment')]"));
  await clickElement(driver, verify);

  const markPaid = await article.findElement(By.xpath(".//button[contains(.,'Mark as paid')]"));
  await clickElement(driver, markPaid);

  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    if (/Registration marked paid/i.test(body)) return true;
    const red = await driver.findElements(By.css(".text-red-400"));
    for (const node of red) {
      const text = (await node.getText()).trim();
      if (text) throw new Error(`Mark paid failed: ${text}`);
    }
    return false;
  }, 20000);

  await clickStatusFilter(driver, "Paid");
  await driver.wait(async () => Boolean(await findArticleByText(driver, email)), 15000);

  const refreshed = await findArticleByText(driver, email);
  assert(refreshed, "Paid registration card disappeared from Paid view");
  const text = await refreshed.getText();
  assert(/\bPaid\b/i.test(text), `Expected paid status, got: ${text.slice(0, 300)}`);
  return true;
}

/** Cancel is available anytime — not only inside the verify panel. */
async function adminCancelRegistration(driver, email) {
  await clickStatusFilter(driver, "Pending");

  const article = await findArticleByText(driver, email);
  assert(article, `Admin list missing registration for ${email}`);

  // Top-level Cancel (registration) — available anytime, outside the verify panel.
  const cancel = await article.findElement(By.xpath(".//button[normalize-space()='Cancel']"));
  await clickElement(driver, cancel);

  await driver.wait(async () => {
    const body = await driver.findElement(By.css("body")).getText();
    if (/Registration cancelled/i.test(body)) return true;
    const red = await driver.findElements(By.css(".text-red-400"));
    for (const node of red) {
      const text = (await node.getText()).trim();
      if (text) throw new Error(`Cancel failed: ${text}`);
    }
    return false;
  }, 20000);

  await clickStatusFilter(driver, "Cancelled");
  await driver.wait(async () => Boolean(await findArticleByText(driver, email)), 15000);

  const refreshed = await findArticleByText(driver, email);
  assert(refreshed, "Cancelled registration missing from Cancelled filter");
  const text = await refreshed.getText();
  assert(/\bCancelled\b/i.test(text), `Expected Cancelled status, got: ${text.slice(0, 300)}`);
  return true;
}

async function main() {
  assert(ADMIN_PASSWORD, "Set SELENIUM_ADMIN_PASSWORD (or use selenium.admin@ivaf.test via ensure-selenium-users)");

  const driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(chromeOptions(Builder, chrome))
    .build();
  const results = [];

  try {
    const guestReg = await submitRegistration(driver, {
      signedOut: true,
      person: GUEST,
    });
    results.push({ step: "signed_out_register", ok: true, ...guestReg });

    await signInUi(driver, MEMBER_EMAIL, MEMBER_PASSWORD);
    results.push({ step: "member_sign_in", ok: true, url: await driver.getCurrentUrl() });

    const memberReg = await submitRegistration(driver, {
      signedOut: false,
      person: {
        username: "selenium_member",
        full_name: "Selenium Member",
        email: MEMBER_EMAIL,
        phone: "9988776655",
        notes: `selenium signed-in ${stamp}`,
      },
    });
    results.push({ step: "signed_in_register", ok: true, ...memberReg });

    await signOut(driver);
    await signInSession(driver, ADMIN_EMAIL, ADMIN_PASSWORD);
    results.push({
      step: "admin_sign_in",
      ok: true,
      email: ADMIN_EMAIL,
      url: await driver.getCurrentUrl(),
    });

    await driver.get(`${BASE}/admin/registrations`);
    await waitCatalogReady(driver);
    await driver.wait(async () => {
      const body = await driver.findElement(By.css("body")).getText();
      if (/Checking access/i.test(body)) return false;
      return /Program registrations|All registrations/i.test(body) && !/Loading…/.test(body);
    }, 30000);

    await clickStatusFilter(driver, "Pending");

    const listBody = await driver.findElement(By.css("body")).getText();
    if (!listBody.includes(guestReg.email) && !listBody.includes(guestReg.notes)) {
      const api = await driver.executeAsyncScript(`
        const done = arguments[arguments.length - 1];
        fetch('/api/registrations')
          .then(r => r.json().then(j => ({ status: r.status, j })))
          .then(done)
          .catch(e => done({ error: String(e) }));
      `);
      throw new Error(
        `Guest registration not in admin UI. api=${JSON.stringify(api).slice(0, 800)} body=${listBody.slice(0, 500)}`,
      );
    }

    await adminMarkPaid(driver, guestReg.email);
    results.push({ step: "admin_mark_paid", ok: true, email: guestReg.email });

    await adminCancelRegistration(driver, memberReg.email);
    results.push({ step: "admin_cancel_anytime", ok: true, email: memberReg.email });

    console.log(JSON.stringify({ ok: true, program: PROGRAM_PATH, results }, null, 2));
  } catch (err) {
    let shot = null;
    try {
      shot = resolve(process.cwd(), "scripts/fixtures/selenium-registration-failure.png");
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
