/**
 * 回答を送信するテンプレート
 *
 * 使い方:
 *   node submit-answer.js <problem-uuid> <answer-file>
 *
 * answer-file はテキストファイルパスを指定。
 * 内容がそのまま回答欄に入力され、送信→確認まで自動実行。
 */
const { getLoggedInPage, closeBrowser } = require('./login-and-session');
const fs = require('fs');

const problemId = process.argv[2];
const answerFile = process.argv[3];

if (!problemId || !answerFile) {
  console.error('Usage: node submit-answer.js <problem-uuid> <answer-file>');
  process.exit(1);
}

const answer = fs.readFileSync(answerFile, 'utf-8').trim();

(async () => {
  const page = await getLoggedInPage();

  const url = `https://netcon.janog.gr.jp/problems/${problemId}`;
  await page.goto(url, { timeout: 60000 });
  await page.waitForTimeout(8000);

  // 回答欄に入力
  const textarea = page.locator('textarea').first();
  if ((await textarea.count()) === 0) {
    console.error('[submit] No textarea found');
    await closeBrowser();
    process.exit(1);
  }

  await textarea.fill(answer);
  console.log('[submit] Filled answer');

  // 送信ボタンクリック
  await page.locator('button:has-text("送信")').first().click();
  console.log('[submit] Clicked 送信');
  await page.waitForTimeout(3000);

  // 確認ダイアログの「解答」ボタンをクリック
  const answerBtn = page.locator('button:has-text("解答")');
  if ((await answerBtn.count()) > 0 && (await answerBtn.first().isVisible())) {
    await answerBtn.first().click();
    console.log('[submit] Clicked 解答 (confirm)');
    await page.waitForTimeout(8000);
  }

  // 結果確認
  const finalText = await page.locator('body').innerText();
  if (finalText.includes('採点中')) {
    console.log('[submit] Answer submitted - 採点中');
  }
  if (finalText.match(/得点\s+\d+/)) {
    const scoreMatch = finalText.match(/得点\s+(\d+)\s+\((\d+%)\)/);
    if (scoreMatch) {
      console.log(`[submit] Score: ${scoreMatch[1]} (${scoreMatch[2]})`);
    }
  }

  await page.screenshot({ path: `/tmp/submit-${problemId}.png`, fullPage: true });
  await closeBrowser();
})();
