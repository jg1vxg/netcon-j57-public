# Level1-9 VRRP Problem

## Problem Statement
L3冗長化としてVRRPを構成。通常時は通信できるが、RT02とRT03が両方Masterになっている。
原因を特定し、RT3を設定変更し、正しいVRRP設定に修正せよ。

## Achievement Conditions
- show vrrp brief でState: Master(RT2) / Backup(RT3)

## Constraints
なし

## Platform
Arista EOS
