/**
 * Shared Selenium helpers for IVAF E2E flows.
 */
import { By, until } from "selenium-webdriver";
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

export function loadEnv() {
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

export const BASE = process.env.SELENIUM_BASE_URL || "http://127.0.0.1:3000";
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const MEMBER_EMAIL = "selenium.member@ivaf.test";
export const MEMBER_PASSWORD = "SeleniumTest1!";
/** Prefer seeded selenium admin; override with team@ivaf.in + SELENIUM_ADMIN_PASSWORD when needed. */
export const ADMIN_EMAIL =
  process.env.SELENIUM_ADMIN_EMAIL || "selenium.admin@ivaf.test";
export const ADMIN_PASSWORD =
  process.env.SELENIUM_ADMIN_PASSWORD ||
  (ADMIN_EMAIL === "selenium.admin@ivaf.test" ? "SeleniumTest1!" : "");
export const OK_PNG = resolve(process.cwd(), "scripts/fixtures/ok.png");

export function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function toBase64Url(value) {
  return Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export async function passwordGrant(email, password) {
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

export async function waitCatalogReady(driver) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const loading = await driver.findElements(By.xpath("//*[contains(text(),'Loading catalog')]"));
    if (loading.length === 0) return;
    await driver.sleep(250);
  }
  throw new Error("Catalog loader did not finish within 20s");
}

export async function setInputValue(driver, el, value, { keys = true } = {}) {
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
  if (keys && !/^https?:\/\//i.test(value)) {
    await el.clear();
    await el.sendKeys(value);
  }
}

export async function clickElement(driver, el) {
  await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", el);
  try {
    await el.click();
  } catch {
    await driver.executeScript("arguments[0].click()", el);
  }
}

export async function signOut(driver) {
  const buttons = await driver.findElements(By.xpath("//button[normalize-space()='Sign out']"));
  if (buttons.length === 0) return;
  await clickElement(driver, buttons[0]);
  await driver.wait(
    until.elementLocated(By.xpath("//button[normalize-space()='Sign in' or normalize-space()='Sign In']")),
    15000,
  );
}

export async function openLogin(driver) {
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

/** UI login — used for member paths. */
export async function signInUi(driver, email, password) {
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

/** Cookie/session login — reliable for switching accounts. */
export async function signInSession(driver, email, password) {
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

export async function uploadPaymentSlip(driver, scopeCss, filePath = OK_PNG) {
  const root = scopeCss ? await driver.findElement(By.css(scopeCss)) : await driver.findElement(By.css("body"));
  const fileInputs = await root.findElements(By.css("input[type='file']"));
  assert(fileInputs.length > 0, `No file input under ${scopeCss || "body"}`);
  await fileInputs[0].sendKeys(filePath);
  await driver.wait(async () => {
    const links = await root.findElements(By.css("a"));
    for (const a of links) {
      const t = (await a.getText()).trim();
      if (/View slip|Payment slip|Open payment slip/i.test(t)) return true;
    }
    const body = await root.getText();
    if (/Could not prepare|Upload failed/i.test(body)) {
      throw new Error(`Payment slip upload error: ${body.slice(0, 500)}`);
    }
    return false;
  }, 45000);
}

export async function findArticleByText(driver, needle) {
  const articles = await driver.findElements(By.css("article"));
  for (const article of articles) {
    const text = await article.getText();
    if (text.includes(needle)) return article;
  }
  return null;
}

export function chromeOptions(Builder, chrome) {
  const options = new chrome.Options();
  options.addArguments(
    "--headless=new",
    "--disable-gpu",
    "--window-size=1400,1000",
    "--no-sandbox",
    "--disable-dev-shm-usage",
  );
  options.setChromeBinaryPath("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
  return options;
}
