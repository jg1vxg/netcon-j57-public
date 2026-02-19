/**
 * 問題ページの内容を取得するテンプレート
 *
 * 使い方:
 *   node fetch-problem.js <problem-uuid> [save-dir]
 *
 * 例:
 *   node fetch-problem.js 4db45581-2147-4db7-80ee-60b473d043eb
 *   node fetch-problem.js 4db45581-2147-4db7-80ee-60b473d043eb ./Level1-5
 *
 * save-dir を指定すると、スクリーンショットをそのフォルダにも保存する。
 */
const { getLoggedInPage, closeBrowser } = require('./login-and-session');
const fs = require('fs');
const path = require('path');

const problemId = process.argv[2];
const saveDir = process.argv[3];

if (!problemId) {
  console.error('Usage: node fetch-problem.js <problem-uuid> [save-dir]');
  process.exit(1);
}

(async () => {
  const page = await getLoggedInPage();

  const url = `https://netcon.janog.gr.jp/problems/${problemId}`;
  console.log(`[fetch] Navigating to ${url}`);
  await page.goto(url, { timeout: 60000 });
  await page.waitForTimeout(8000);

  const bodyText = await page.locator('body').innerText();
  console.log('\n=== PROBLEM CONTENT ===');
  console.log(bodyText);

  // Save screenshot to /tmp
  const tmpPath = `/tmp/problem-${problemId}.png`;
  await page.screenshot({ path: tmpPath, fullPage: true });
  console.log(`\nScreenshot: ${tmpPath}`);

  // Also save to problem folder if specified
  if (saveDir) {
    if (!fs.existsSync(saveDir)) {
      fs.mkdirSync(saveDir, { recursive: true });
    }
    const folderPath = path.join(saveDir, 'problem.png');
    fs.copyFileSync(tmpPath, folderPath);
    console.log(`Screenshot copied to: ${folderPath}`);
  }

  await closeBrowser();
})();
