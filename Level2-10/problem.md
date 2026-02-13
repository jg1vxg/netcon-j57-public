# Level2-10 Routing Problem (RT-02/RT-03 only)

## Problem Statement
SV-01(192.168.10.100)→SV-02(192.168.20.200) ping不可。RT-02/RT-03を修正。

## Achievement Conditions
- ping -c 5 192.168.20.200 成功(0% loss)

## Constraints
- RT-02/RT-03のみ設定変更可
- RT-01/RT-04はenable不可(show run見れない)
- IF追加/削除/shutdown禁止、IP変更禁止
- Static Route/PBR禁止
- mgmtポート転送禁止
