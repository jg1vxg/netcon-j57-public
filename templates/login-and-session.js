/**
 * NETCON ログイン＆セッション管理モジュール
 *
 * 使い方:
 *   const { getLoggedInPage, closeBrowser } = require('./login-and-session');
 *   const page = await getLoggedInPage();
 *   // ... 操作
 *   await closeBrowser();
 *
 * セッション(cookie)を /tmp/netcon-session.json に保存し再利用する。
 */
const { chromium } = require('playwright');
const fs = require('fs');

const SESSION_FILE = '/tmp/netcon-session.json';
const INFO = {
  loginUrl: 'https://netcon.janog.gr.jp/login',
  username: 'HOGEHOGE',
  password: 'HOGEHOGE',
};

let _browser = null;
let _context = null;

async function getLoggedInPage() {
  _browser = await chromium.launch({ headless: true });

  // セッション再利用を試みる
  const contextOpts = {};
  if (fs.existsSync(SESSION_FILE)) {
    try {
      contextOpts.storageState = SESSION_FILE;
    } catch (_) {}
  }

  _context = await _browser.newContext(contextOpts);
  const page = await _context.newPage();
  page.setDefaultTimeout(60000);

  // ログイン状態チェック - problemsページにアクセスしてリダイレクトされるか
  await page.goto('https://netcon.janog.gr.jp/problems', { timeout: 60000 });
  await page.waitForTimeout(5000);

  const url = page.url();
  if (url.includes('login')) {
    // セッション切れ → 再ログイン
    console.log('[session] Logging in...');
    await page.waitForTimeout(2000);
    await page.locator('input[type="text"]').first().fill(INFO.username);
    await page.locator('input[type="password"]').first().fill(INFO.password);
    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(5000);
    console.log('[session] Logged in:', page.url());
  } else {
    console.log('[session] Session reused, already logged in');
  }

  // セッション保存
  await _context.storageState({ path: SESSION_FILE });
  return page;
}

async function closeBrowser() {
  if (_context) {
    try { await _context.storageState({ path: SESSION_FILE }); } catch (_) {}
  }
  if (_browser) await _browser.close();
}

module.exports = { getLoggedInPage, closeBrowser };
