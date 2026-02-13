# Level2-9 BGP ECMP Maintenance (手動採点)

## Problem Statement
RT-02のserviceoutコマンドで迂回させたいが、RT-04上で10.1.0.0/24のnext hopからRT-02が外れない。
serviceoutでRT-02を迂回、serviceinで戻せるようにする。

## Achievement Conditions
- serviceout後: RT-04の10.1.0.0/24がRT-03(Eth2)のみ
- servicein後: ECMP復帰(RT-02+RT-03両方)

## Constraints
- serviceout/serviceinのalias内容変更禁止
- ECMP操作はserviceout/serviceinのみ

## Platform
Arista EOS (BGP, ECMP)
