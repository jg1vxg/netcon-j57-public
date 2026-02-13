# Level1-15 SNMP Interface Shutdown Problem

## Problem Statement
RT-02の設定変更後、SV-01(192.168.1.10)からRT-04(Lo0: 192.0.2.4)への疎通不可。
RT-01のEth1をshutdownしてバックアップ経路(RT-03経由)に切り替えたいが、RT-01にログインしても設定変更権限なし。
SV-01からSNMPでRT-01のEth1をshutdownして疎通回復する。

## Achievement Conditions
- SV-01(192.168.1.10) → RT-04 Lo0(192.0.2.4) ping成功

## Constraints
- すべてのルータで設定変更禁止（showは可）

## Key
- SV-01からSNMPでRT-01のEth1をadmin down
- SNMPv2c/v3でifAdminStatus MIBを使用
