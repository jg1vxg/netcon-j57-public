# Level2-8 BGP MED Problem

## Problem Statement
AS65100←→AS65200の2本回線。RT-01↔RT-04の帯域大遅延低リンクにトラフィック集約したい。
行き: Local Preference済み。帰り: MED制御のはずがRT-02経由で戻ってくる。

## Achievement Conditions
- SV-01→SV-04: RT-01↔RT-04経由
- SV-02→SV-01: RT-04↔RT-01経由

## Constraints
- MED属性以外の制御禁止
