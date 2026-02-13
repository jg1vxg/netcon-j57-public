# Level1-10 BGP Session Down Problem

## Problem Statement
AS65001の運用担当者。AS65002とのBGPピアリングを設定・疎通確認済みだったが、数日後BGPセッションがDownした。
物理リンクやL2障害は発生していない。原因を特定し復旧させる。

## Achievement Conditions
- RT-01でRT-02向けBGPセッションがEstablished

## Constraints
- ログインできるのはRT-01のみ

## Notes
- cRPD使用（Juniper）。ライセンス問題が発生する場合は `request system license add /config/license/license.lic` で復旧。
- RT-01の設定は変更していないのにBGPが落ちた → RT-02側で何か変わった可能性

## Platform
Juniper cRPD
