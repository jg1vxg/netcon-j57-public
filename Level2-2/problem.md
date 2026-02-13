# Level2-2 OSPF + Backup Route Problem

## Problem Statement
### 設問1
RT-03とRT-04間でOSPFネイバーが張れない。RT-03を修正。

### 設問2
SV-01(192.168.10.100)からRT-02/03のEth2宛をバックアップ回線経由で通信させたい。
RT-01にstatic route設定済みだがメイン回線を通る。RT-01を修正してバックアップ経由にする。

## Achievement Conditions
- RT-03/RT-04間OSPF成立
- SV-01→192.168.20.1, 192.168.20.17がバックアップ回線経由

## Constraints
- RT-02: ログイン可、設定変更不可
- RT-04: ログイン不可
