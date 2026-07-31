#!/usr/bin/env node
/**
 * Selenium E2E: program registration (signed-out + signed-in) → admin mark paid / cancel verify.
 *
 * Prerequisites:
 *   - npm run seed:supabase
 *   - node scripts/ensure-selenium-users.mjs
 *   - dev server on http://127.0.0.1:3000
 *   - SELENIUM_ADMIN_PASSWORD for team@ivaf.in
 *
 * Usage:
 *   SELENIUM_ADMIN_PASSWORD='…' node scripts/selenium-registration-flow.mjs
 */
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (!m) continue;
    const key = m[1].trim();
    let val = m[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const BASE = process.env.SELENIUM_BASE_URL || "http://127.0.0.1:3000";
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const MEMBER_EMAIL = "selenium.member@ivaf.test";
const MEMBER_PASSWORD = "SeleniumTest1!";
const ADMIN_EMAIL = process.env.SELENIUM_ADMIN_EMAIL || "team@ivaf.in";
const ADMIN_PASSWORD = process.env.SELENIUM_ADMIN_PASSWORD || "";
const PROGRAM_PATH = process.env.SELENIUM_PROGRAM_PATH || "/courses/basic-photography";
const OK_PNG = resolve(process.cwd(), "scripts/fixtures/ok.png");

const stamp = Date.now().toString(36);
const GUEST = {
  username: `selguest_${stamp}`.slice(0, 30),
  full_name: "Selenium Guest Registrant",
  email: `selenium.guest.${stamp}@ivaf.in`,
  phone: "9876543210",
  notes: `selenium signed-out ${stamp}`,
};

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function toBase64Url(value) {
  return Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function passwordGrant(email, password) {
  assert(SUPABASE_URL && SUPABASE_ANON, "Missing NEXT_PUBLIC_SUPABASE_URL / ANON_KEY in .env.local");
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON,
      Authorization: `Bearer ${SUPABASE_ANON}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || data.error || `login failed (${res.status})`);
  }
  return data;
}

async function waitCatalogReady(driver) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const loading = await driver.findElements(By.xpath("//*[contains(text(),'Loading catalog')]"));
    if (loading.length === 0) return;
    await driver.sleep(250);
  }
  throw new Error("Catalog loader did not finish within 20s");
}

async function setInputValue(driver, el, value, { keys = true } = {}) {
  await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", el);
  try {
    await el.click();
  } catch {
    await driver.executeScript("arguments[0].focus()", el);
  }
  await driver.executeScript(
    `
    const el = arguments[0];
    const value = arguments[1];
    if (el.type === "file") {
      throw new Error("Refusing to set file input to: " + value);
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set
      || Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
    const last = el.value;
    if (setter) setter.call(el, value);
    else el.value = value;
    const tracker = el._valueTracker;
    if (tracker) tracker.setValue(last || "");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  `,
    el,
    value,
  );
  // Avoid sendKeys for URL-like values — Chrome can treat them as file paths.
  if (keys && !/^https?:\/\//i.test(value)) {
    await el.clear();
    await el.sendKeys(value);
  }
}

async function clickElement(driver, el) {
  await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", el);
  try {
    await el.click();
  } catch {
    await driver.executeScript("arguments[0].click()", el);
  }
}

async function fillByLabel(driver, labelText, value) {
  const input = await driver.findElement(
    By.xpath(
      `//*[@id='register']//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${labelText.toLowerCase()}')]/following::input[1][not(@type='file')] | //*[@id='register']//label[contains(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${labelText.toLowerCase()}')]/following::textarea[1]`,
    ),
  );
  await setInputValue(driver, input, value);
  return input;
}

async function openLogin(driver) {
  await driver.get(`${BASE}/`);
  await waitCatalogReady(driver);
  const alreadyOut = await driver.findElements(
    By.xpath("//button[normalize-space()='Sign in' or normalize-space()='Sign In']"),
  );
  if (alreadyOut.length === 0) {
    await signOut(driver);
  }
  const signInBtn = await driver.wait(
    until.elementLocated(By.xpath("//button[normalize-space()='Sign in' or normalize-space()='Sign In']")),
    10000,
  );
  await clickElement(driver, signInBtn);
  await driver.wait(until.elementLocated(By.css("input[type='email']")), 10000);
}

/** UI login — used for the signed-in member path. */
async function signInUi(driver, email, password) {
  await openLogin(driver);
  const emailEl = await driver.findElement(By.css("form input[type='email'], form input[autocomplete='email']"));
  const passwordEl = await driver.findElement(
    By.css("form input[autocomplete='current-password'], form input[type='password']"),
  );
  await setInputValue(driver, emailEl, email);
  await setInputValue(driver, passwordEl, password);
  const submit = await driver.findElement(
    By.xpath("//form//button[@type='submit' and contains(.,'Sign in')]"),
  );
  await clickElement(driver, submit);
  await driver.wait(async () => {
    const url = await driver.getCurrentUrl();
    if (url.includes("/dashboard") || url.includes("/admin")) return true;
    const redErrors = await driver.findElements(By.css(".text-red-400"));
    for (const node of redErrors) {
      const text = (await node.getText()).trim();
      if (text) throw new Error(`Sign-in error for ${email}: ${text}`);
    }
    return false;
  }, 25000);
}

/** Cookie/session login — reliable for switching to admin after a member session. */
async function signInSession(driver, email, password) {
  const data = await passwordGrant(email, password);
  const ref = new URL(SUPABASE_URL).hostname.split(".")[0];
  const storageKey = `sb-${ref}-auth-token`;
  const session = {
    access_token: data.access_token,
    token_type: data.token_type,
    expires_in: data.expires_in,
    expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    refresh_token: data.refresh_token,
    user: data.user,
  };
  const encoded = `base64-${toBase64Url(JSON.stringify(session))}`;
  const chunkSize = 3180;
  const chunks = encoded.match(new RegExp(`.{1,${chunkSize}}`, "g")) || [encoded];

  await driver.get(`${BASE}/`);
  await waitCatalogReady(driver);
  await driver.manage().deleteAllCookies();

  if (chunks.length === 1) {
    await driver.manage().addCookie({ name: storageKey, value: chunks[0], path: "/" });
  } else {
    for (let i = 0; i < chunks.length; i++) {
      await driver.manage().addCookie({
        name: `${storageKey}.${i}`,
        value: chunks[i],
        path: "/",
      });
    }
  }

  await driver.navigate().refresh();
  await waitCatalogReady(driver);
  await driver.wait(async () => {
    const buttons = await driver.findElements(By.xpath("//button[normalize-space()='Sign out']"));
    return buttons.length > 0;
  }, 20000);
}

async function signOut(driver) {
  const buttons = await driver.findElements(By.xpath("//button[normalize-space()='Sign out']"));
  if (buttons.length === 0) return;
  await clickElement(driver, buttons[0]);
  await driver.wait(
    until.elementLocated(By.xpath("//button[normalize-space()='Sign in' or normalize-space()='Sign In']")),
    15000,
  );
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
    await fileInputs[0].sendKeys(OK_PNG);
    await driver.wait(async () => {
      const body = await driver.findElement(By.css("body")).getText();
      if (/Upload failed|Could not prepare|Images only|at most|max \d+ KB/i.test(body) && /red|failed/i.test(body)) {
        // keep waiting unless explicit failure under uploader
      }
      const links = await driver.findElements(By.xpath("//*[@id='register']//a[contains(.,'View slip')]"));
      if (links.length) return true;
      if (/Could not prepare|Upload failed/i.test(body)) {
        throw new Error(`Payment slip upload error: ${body.slice(0, 500)}`);
      }
      return false;
    }, 45000);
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

async function findRegistrationCard(driver, emailOrNotes) {
  const articles = await driver.findElements(By.css("article"));
  for (const article of articles) {
    const text = await article.getText();
    if (text.includes(emailOrNotes)) return article;
  }
  return null;
}

async function adminMarkPaid(driver, email) {
  const article = await findRegistrationCard(driver, email);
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

  // Paid items leave the Pending filter — switch to Paid filter to confirm.
  // Scope to the status filter group (avoid matching "Mark as paid").
  const paidFilter = await driver.findElement(
    By.xpath("//*[@role='group' and @aria-label='Filter by payment status']//button[starts-with(normalize-space(.),'Paid')]"),
  );
  await clickElement(driver, paidFilter);
  await driver.wait(async () => {
    const card = await findRegistrationCard(driver, email);
    return Boolean(card);
  }, 15000);

  const refreshed = await findRegistrationCard(driver, email);
  assert(refreshed, "Paid registration card disappeared from Paid view");
  const text = await refreshed.getText();
  assert(/\bPaid\b/i.test(text), `Expected paid status, got: ${text.slice(0, 300)}`);
  return true;
}

async function adminCancelVerify(driver, email) {
  // Return to Pending so the member registration is visible again.
  const pendingFilter = await driver.findElement(
    By.xpath("//*[@role='group' and @aria-label='Filter by payment status']//button[starts-with(normalize-space(.),'Pending')]"),
  );
  await clickElement(driver, pendingFilter);
  await driver.sleep(500);

  const article = await findRegistrationCard(driver, email);
  assert(article, `Admin list missing registration for ${email}`);

  const verify = await article.findElement(By.xpath(".//button[contains(.,'Verify payment')]"));
  await clickElement(driver, verify);
  await article.findElement(By.xpath(".//button[contains(.,'Mark as paid')]"));

  const cancel = await article.findElement(By.xpath(".//button[normalize-space()='Cancel']"));
  await clickElement(driver, cancel);

  await driver.wait(async () => {
    const markPaid = await article.findElements(By.xpath(".//button[contains(.,'Mark as paid')]"));
    return markPaid.length === 0;
  }, 10000);

  return true;
}

async function main() {
  assert(ADMIN_PASSWORD, "Set SELENIUM_ADMIN_PASSWORD for team@ivaf.in");

  const options = new chrome.Options();
  options.addArguments(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1400,1000",
    "--no-sandbox",
    "--disable-dev-shm-usage",
  );
  options.setChromeBinaryPath("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");

  const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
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
    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(.,'Program registrations') or contains(.,'All registrations')]")),
      20000,
    );
    await driver.wait(async () => {
      const body = await driver.findElement(By.css("body")).getText();
      if (/Could not|Unauthorized|Forbidden|error/i.test(body) && /registrations/i.test(body)) {
        // keep scanning; surface later if empty
      }
      return !/Loading…/.test(body);
    }, 20000);

    // Prefer Pending filter so new enrolments are visible.
    const pendingFilter = await driver.findElement(
      By.xpath("//*[@role='group' and @aria-label='Filter by payment status']//button[starts-with(normalize-space(.),'Pending')]"),
    );
    await clickElement(driver, pendingFilter);
    await driver.sleep(500);

    const listBody = await driver.findElement(By.css("body")).getText();
    if (!listBody.includes(guestReg.email) && !listBody.includes(guestReg.notes)) {
      // Debug: ask the page what the API returned under this session.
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

    await adminCancelVerify(driver, memberReg.email);
    results.push({ step: "admin_cancel_verify", ok: true, email: memberReg.email });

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
