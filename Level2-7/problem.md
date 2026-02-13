# Level2-7 OSPF Path Selection (手動採点)

## Problem Statement
RT-03から広報される10.1.0.0/24がRT-02経由で聞こえている。SV-01→10.1.0.1のtracerouteが4hop(RT-02経由)になっている。3hop(RT-03直接)にしたい。

## Achievement Conditions
- traceroute: SV-01→RT-01→RT-03→RT-04 (3hop)
- RT-01がRT-02からの10.1.0.0/24経路は受け取れる状態を維持

## Constraints
- Interface Down, Static Route禁止
- ルーティングプロトコル変更禁止(OSPF)
- RT-02ログイン禁止
- 手動採点：報告書に原因と設定を記載

## Notes
手動採点問題なので報告書スタイルの回答が必要
