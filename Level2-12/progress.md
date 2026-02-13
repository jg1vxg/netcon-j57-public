# Level2-12 Progress

## 問題概要
802.1X + MAB (MAC Authentication Bypass) 問題。RADIUS設定変更後にMABが失敗。

## 状態
完了 - 満点 200/200点

## 原因
1. `/config/mab.conf` のRADIUS共有秘密が `netconnetconnetcon` → 正しくは `netcon123`
2. `/usr/local/bin/mabd.py` にMessage-Authenticator属性が欠如 → `Message-Authenticator = 0x00` を追加

## 修正手順
1. sed -i 's/secret=netconnetconnetcon/secret=netcon123/' /config/mab.conf
2. sed -i '/Service-Type = Framed-User/a\        f"Message-Authenticator = 0x00",' /usr/local/bin/mabd.py
3. Kill old mabd.py, start new one: python3 /usr/local/bin/mabd.py &
4. Wait ~30s for MAB re-authentication
