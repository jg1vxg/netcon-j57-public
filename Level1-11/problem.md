# Level1-11 BGP Routing Problem

## Problem Statement
SV-01からSV-02(192.168.20.200)にpingが通らない。RT-02の設定を修正して通るようにする。

## Achievement Conditions
- SV-01(192.168.10.100) → SV-02(192.168.20.200) ping成功
- パケットはRT-01, RT-02, RT-03, RT-04によって転送される
- RT-02はRT-01/RT-03の両方とBGPネイバーを確立

## Constraints
- 設定変更はRT-02のみ
- インターフェース追加・変更禁止
- PBR禁止
- mgmtポートでの転送禁止

## Topology
SV-01 -- RT-01 -- RT-02 -- RT-03 -- RT-04 -- SV-02
