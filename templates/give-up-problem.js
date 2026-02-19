/**
 * 問題環境を棄権(解放)するテンプレート
 *
 * 使い方:
 *   node give-up-problem.js <problem-uuid>
 *
 * 別の問題に取り組むために現在の環境を解放する。
 */
const { getLoggedInPage, closeBrowser } = require('./login-and-session');

const problemId = process.argv[2];
if (!problemId) {
  console.error('Usage: node give-up-problem.js <problem-uuid>');
  process.exit(1);
}

(async () => {
  const page = await getLoggedInPage();

  const url = `https://netcon.janog.gr.jp/problems/${problemId}`;
  await page.goto(url, { timeout: 60000 });
  await page.waitForTimeout(8000);

  const bodyText = await page.locator('body').innerText();

  if (bodyText.includes('諦める')) {
    await page.locator('button:has-text("諦める")').first().click();
    console.log('[give-up] Clicked give-up button');
    await page.waitForTimeout(3000);

    // 確認ボタン
    const confirmBtns = await page.locator('button:has-text("棄権"), button:has-text("OK"), button:has-text("はい")').all();
    for (const btn of confirmBtns) {
      if (await btn.isVisible()) {
        const text = await btn.textContent();
        await btn.click();
        console.log(`[give-up] Confirmed: ${text.trim()}`);
        break;
      }
    }
    await page.waitForTimeout(8000);
    console.log('[give-up] Environment released');
  } else {
    console.log('[give-up] No active environment found for this problem');
  }

  await closeBrowser();
})();
