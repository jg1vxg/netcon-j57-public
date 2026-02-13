# Level1-7 OSPF Neighbor Problem

## Problem Statement
OSPFの設定を完了しネイバーの状況を確認しようとしたが、ネイバーが上がっていない。
原因を調査し、ネイバーを上げて、ループバックアドレス間で通信ができるようにする。

## Achievement Conditions
- OSPFのネイバーが上がっていること (FULL state)
- RT-01からRT-02のループバック(2.2.2.2)にping(source 1.1.1.1)が通ること

## Constraints
- 設定の追加・削除は禁止、修正・変更は可能
- スタティックルートの設定は禁止

## Topology
RT-01 -- RT-02
- RT-01 Loopback: 1.1.1.1
- RT-02 Loopback: 2.2.2.2
- Link: 192.168.0.0/x

## Platform
Cisco IOS (show ip ospf neighbor形式から推測)
