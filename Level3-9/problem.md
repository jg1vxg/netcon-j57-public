# Level3-9: EVPN/VXLAN Multi-homing リンク復旧遅延

## 問題文
2 Spine + 4 Leaf EVPN/VXLANファブリック。一部ServerはMulti-homing構成。
リンク復旧時に20秒程度通信不可。5秒以内にする必要あり。

## トポロジ
2 Spine + 4 Leaf + Servers (一部multi-homed)

## 達成条件
全サーバーで、リンク復旧からping再開まで5秒以内

## 制約
- 設定の変更・削除は禁止、追加のみ可能

## 補足
- shutdown/no shutdownでリンク断/復旧テスト
- pingのデフォルトインターバル1秒、icmp_seq 5個欠落=5秒断
