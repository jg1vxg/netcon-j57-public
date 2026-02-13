# Level1-13 Static Route / Loopback Problem

## Problem Statement
static routeによるLoopback間通信検証。RT-04(192.0.2.4)からRT-01(192.0.2.1)にpingが通らない。

## Achievement Conditions
- RT-04 Loopback0(192.0.2.4) → RT-01 Loopback0(192.0.2.1) ping成功
- tracerouteでRT-02経由でRT-01に到達

## Constraints
- すべてのRTでstatic route追加禁止
- すべてのRTで設定済static routeの変更/削除禁止
- すべてのRTで各インターフェースのIPアドレス変更禁止
