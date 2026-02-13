# Level2-13: OSPF IPv6追加後にIPv4が動作しなくなった問題

## 問題概要
OSPFネットワークでIPv6対応を追加した後、IPv4が動作しなくなった。IPv6は正常に動作するが、PC-01からPC-02（192.168.2.2）へのIPv4 pingが失敗する。RT-01のみ修正可能。

## トポロジ
```
PC-01(.2)--192.168.1.0/24--RT-02(.2)--(10.1.2.0/24)--RT-01--(10.1.3.0/24)--RT-03(.2)--192.168.2.0/24--PC-02(.2)
```

## プラットフォーム
- Arista cEOSLab (EOS-4.34.3M)

## 根本原因
RT-01はIPv4をOSPFv2（`router ospf 1`）で、IPv6をOSPFv3（`router ospfv3`）で構成していた。しかしRT-02/RT-03はIPv4もIPv6もOSPFv3（`router ospfv3` の `address-family ipv4` と `address-family ipv6`）で構成していた。

OSPFv2とOSPFv3は完全に別のプロトコルであり、相互運用できない。そのためRT-01のOSPFv2はネイバーを確立できず、IPv4経路交換ができなかった。

## 解決策
1. OSPFv2設定（`router ospf 1`、`ip ospf area`）を完全に削除
2. OSPFv3に`address-family ipv4`を追加
3. 各インターフェースに`ospfv3 ipv4 area 0.0.0.0`を設定

## 教訓
- IPv6対応でOSPFv3を導入する際、IPv4もOSPFv3のaddress-family ipv4に移行すべき場合がある
- OSPFv2とOSPFv3は別プロトコルで相互運用不可
- `show ip ospf neighbor`が空でも`show ipv6 ospf neighbor`に結果があれば、プロトコルの不一致を疑う
