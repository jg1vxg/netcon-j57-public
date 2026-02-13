# Level2-12: 802.1X/MAB 認証

## 問題文
A社はIEEE 802.1Xを導入。対応端末は認証成功時のみ社内ネットワークに参加可能。
プリンタ・IoT機器など802.1X未対応端末はMAC Authentication Bypass(MAB)で対応。

RADIUS認証基盤のセキュリティ要件見直し後に設定変更が実施され、以下の障害発生:
- 802.1X対応端末は通信可能（正常）
- 非802.1X端末はネットワーク参加不可（障害）

## 達成条件
1. 802.1Xの疎通維持: PC$ ping -c 3 8.8.8.8 → 成功
2. MABの疎通復旧: PC$ ping -c 3 8.8.8.8 → 成功
3. 認証ログ上でMAB成功: RADIUSログでIoTの認証がAccess-Accept

## 制約
- 端末・上流の変更禁止
- 認証方式・セキュリティ要件の維持
- 変更可能な箇所は AUTH の運用設定のみ

## UUID
788487b3-7b3e-4ef5-ac68-aa07b20cddb9

## プラットフォーム
Linux (hostapd + FreeRADIUS)
