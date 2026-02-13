# Level1-5 MLAG Problem

## Problem Statement
データセンタの Leaf スイッチ 2 台で MLAG を構成し、
サーバ（または Spine）へ冗長接続する構成を作成した。
しかし、MLAG が確立せず inactive のまま となっている。
- 物理リンクは up
- Peer Link も up
- それでも MLAG が確立しない

原因を特定し、正しい MLAG 設定に修正せよ。

## Achievement Conditions
- MLAG：active
- `show mlag` で state: Active, negotiation status: Connected を確認

## Platform
Arista EOS (MLAG)
