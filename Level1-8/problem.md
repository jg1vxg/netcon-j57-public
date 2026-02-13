# Level1-8 Routing/Packet Loss Problem

## Problem Statement
ネットワークで通信不安定事象が発生:
- SV-01からインターネット(8.8.8.8)へのpingが30%程度パケロス
- SV-02からSV-01(200.0.0.10)へのpingが30%程度パケロス
効率の悪い通信経路が原因。効率の良い通信経路に修正する。

## Achievement Conditions
- SV-01→8.8.8.8: 0% packet loss (100回ping)
- SV-02→200.0.0.10: 0% packet loss (100回ping)

## Constraints
- RT-01/SW-01にはログインできない

## Topology
SV-01, SV-02, RT-01, SW-01 + インターネット接続
