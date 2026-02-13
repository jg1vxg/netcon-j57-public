# Level1-4 Problem

## Problem Statement

あなたは BGP を勉強し始めた学生です。

それっぽいコンフィグを入れて BGP が established になっていることを確認しましたが、PC01 から PC02 までパケットが到達しないことがわかりました。

原因を特定して、直してあげましょう。

## Achievement Conditions
- PC01 から PC02 の 192.168.3.0/24 に対して ping が通ること
- ping 192.168.3.1

## Constraints
- Static Route を設定するのは禁止です。
- BGP を用いて経路を設定すること
- トポロジ図の範囲内で回答すること

## Topology
PC01 -- RT-01 -- RT-02 -- PC02
- PC01: 192.168.2.0/24 side
- PC02: 192.168.3.0/24 side
- Link between RT-01 and RT-02: 192.168.1.0/24
