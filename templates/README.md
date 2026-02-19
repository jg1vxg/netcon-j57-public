# NETCON テンプレートスクリプト

## ブラウザ操作 (Node.js + Playwright)

すべてのスクリプトは `login-and-session.js` を通してセッションを再利用する。

| スクリプト | 用途 | 使い方 |
|---|---|---|
| `login-and-session.js` | ログイン＆セッション管理モジュール | 他のスクリプトから `require()` |
| `fetch-problem.js` | 問題文の取得 | `node fetch-problem.js <uuid>` |
| `start-challenge.js` | 環境作成＋SSH情報取得 | `node start-challenge.js <uuid>` |
| `submit-answer.js` | 回答送信＋確認 | `node submit-answer.js <uuid> <answer.txt>` |
| `check-scores.js` | 全問スコア確認 | `node check-scores.js` |
| `give-up-problem.js` | 環境棄権(解放) | `node give-up-problem.js <uuid>` |

## SSH操作 (Expect)

| スクリプト | 用途 | 使い方 |
|---|---|---|
| `ssh-investigate.exp` | 調査コマンド実行 | `expect ssh-investigate.exp <host> <port> <user> <pass> <node> <cmds.txt>` |
| `ssh-configure.exp` | 設定投入 | `expect ssh-configure.exp <host> <port> <user> <pass> <node> <config.txt> <frr\|eos>` |
| `ssh-ping-test.exp` | ping/traceroute疎通確認 | `expect ssh-ping-test.exp <host> <port> <user> <pass> <node> <target_ip> [count]` |

## 典型的なワークフロー

```bash
# 1. 問題文取得
node templates/fetch-problem.js <uuid> > waigaya-N/problem.txt

# 2. 環境作成
node templates/start-challenge.js <uuid>
# → SSH情報が /tmp/ssh-info-<uuid>.txt に保存される

# 3. 調査
echo -e "show running-config\nshow ip route\nshow bgp summary" > /tmp/cmds.txt
expect templates/ssh-investigate.exp <host> <port> <user> <pass> 1 /tmp/cmds.txt

# 4. 設定投入
expect templates/ssh-configure.exp <host> <port> <user> <pass> 1 config.txt frr

# 5. 疎通確認
expect templates/ssh-ping-test.exp <host> <port> <user> <pass> 5 192.168.20.200 5

# 6. 回答送信
node templates/submit-answer.js <uuid> waigaya-N/waigaya-N-ans.md

# 7. スコア確認
node templates/check-scores.js

# 8. 環境解放(次の問題に進む場合)
node templates/give-up-problem.js <uuid>
```
