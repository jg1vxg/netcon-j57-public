/**
 * 全問題のスコアを確認するテンプレート
 *
 * 使い方:
 *   node check-scores.js
 *
 * 全問題（ワイガヤ, Level1, Level2, Level3, 現地問題）のスコア一覧を表示する。
 */
const { getLoggedInPage, closeBrowser } = require('./login-and-session');

(async () => {
  const page = await getLoggedInPage();

  await page.goto('https://netcon.janog.gr.jp/problems', { timeout: 60000 });
  await page.waitForTimeout(8000);

  const links = await page.locator('a[href*="/problems/"]').all();
  console.log('=== SCORE BOARD ===');
  for (const link of links) {
    const text = await link.textContent();
    const href = await link.getAttribute('href');
    if (text && href && href.includes('#answers')) {
      const clean = text.trim().replace(/\s+/g, ' ');
      const uuid = href.split('/problems/')[1]?.replace('#answers', '');
      console.log(`${clean}  [${uuid}]`);
    }
  }

  await closeBrowser();
})();
