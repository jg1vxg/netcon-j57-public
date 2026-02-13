# Level1-12 L3VPN/BGP VPNv4 Problem

## Problem Statement
L3VPN設定作業前の事前確認。RR1がRT-01から学習している経路が一部RT-02に広報されていない。

## Achievement Conditions
RR1で `show bgp vpnv4 unicast neighbors 2.2.2.2 advertised-routes | i 192.168.102` の結果:
```
192.168.102.0/24   1.1.1.1         1.1.1.1         ?
```

## Constraints
- Static Route禁止
- 既存設定の削除禁止
- 既存の状態に影響を与えない
- 事前確認以上のことは行わない

## Platform
Cisco IOS (BGP VPNv4, L3VPN, Route Reflector)
