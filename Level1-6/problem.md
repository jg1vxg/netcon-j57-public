# Level1-6 VARP Problem

## Problem Statement
RT2 / RT3 を MLAG 構成とし、RT1のデフォルトゲートウェイとして VARP を使用している。
しかし、RT1からゲートウェイへの ARP が解決しない、ping が不安定。
原因を特定し、RT3を設定変更し、正しい VARP 設定に修正せよ。

## Achievement Conditions
- show ip virtual-router の State が RT02 と RT03 の両方にて active になっていること
- Virtual IP: 10.0.10.1 on Vlan10

## Constraints
なし

## Platform
Arista EOS (VARP/MLAG)
