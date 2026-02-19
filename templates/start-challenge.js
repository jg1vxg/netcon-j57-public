/**
 * 問題環境を作成し、SSH接続情報を取得するテンプレート
 *
 * 使い方:
 *   node start-challenge.js <problem-uuid> [save-dir]
 *
 * 出力: SSH接続情報(ホスト、ポート、ユーザー、パスワード)
 *       結果は /tmp/ssh-info-<uuid>.txt にも保存される
 *       save-dir 指定時はそのフォルダにも ssh-info.json として保存
 */
const { getLoggedInPage, closeBrowser } = require('./login-and-session');
const fs = require('fs');
const path = require('path');

const problemId = process.argv[2];
const saveDir = process.argv[3];

if (!problemId) {
  console.error('Usage: node start-challenge.js <problem-uuid> [save-dir]');
  process.exit(1);
}

(async () => {
  const page = await getLoggedInPage();

  const url = `https://netcon.janog.gr.jp/problems/${problemId}`;
  await page.goto(url, { timeout: 60000 });
  await page.waitForTimeout(8000);

  const bodyText = await page.locator('body').innerText();

  // 既に環境がある場合
  if (bodyText.includes('便利コピー') && bodyText.includes('ssh ')) {
    console.log('[challenge] Environment already exists');
  } else if (bodyText.includes('チャレンジ')) {
    console.log('[challenge] Creating new environment...');
    await page.locator('button:has-text("チャレンジ")').first().click();

    for (let i = 0; i < 30; i++) {
      await page.waitForTimeout(5000);
      const currentText = await page.locator('body').innerText();
      process.stdout.write(`  Attempt ${i + 1}...`);
      if (currentText.includes('便利コピー') || currentText.includes('ssh ')) {
        console.log(' Ready!');
        break;
      }
      console.log(' waiting');
    }
  } else if (bodyText.includes('ロック中')) {
    console.error('[challenge] Locked - another problem is active');
    await closeBrowser();
    process.exit(1);
  }

  // SSH情報を抽出
  const finalText = await page.locator('body').innerText();
  const sshMatch = finalText.match(/ssh\s+(\S+)@(\S+)\s+-p\s+(\d+)/);
  const pwMatch = finalText.match(/\n([A-Za-z0-9]{20,})\n/);

  const sshInfo = {
    command: sshMatch ? sshMatch[0] : 'NOT FOUND',
    user: sshMatch ? sshMatch[1] : '',
    host: sshMatch ? sshMatch[2] : '',
    port: sshMatch ? sshMatch[3] : '',
    password: pwMatch ? pwMatch[1] : 'NOT FOUND',
  };

  console.log('\n=== SSH INFO ===');
  console.log(`Command:  ${sshInfo.command}`);
  console.log(`Password: ${sshInfo.password}`);
  console.log(`Host:     ${sshInfo.host}`);
  console.log(`Port:     ${sshInfo.port}`);
  console.log(`User:     ${sshInfo.user}`);

  // ファイルに保存
  const infoJson = JSON.stringify(sshInfo, null, 2);
  const infoPath = `/tmp/ssh-info-${problemId}.txt`;
  fs.writeFileSync(infoPath, infoJson);
  console.log(`\nSaved to ${infoPath}`);

  // 問題フォルダにも保存
  if (saveDir) {
    if (!fs.existsSync(saveDir)) {
      fs.mkdirSync(saveDir, { recursive: true });
    }
    const folderPath = path.join(saveDir, 'ssh-info.json');
    fs.writeFileSync(folderPath, infoJson);
    console.log(`Also saved to ${folderPath}`);
  }

  await closeBrowser();
})();
