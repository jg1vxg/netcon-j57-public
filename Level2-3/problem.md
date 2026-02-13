# Level2-3 QoS Rate Limiting Problem

## Problem Statement
RT-01でGi3から送信されるUDPパケットを1Mbps程度に制限しようとしているが想定通り動作しない。修正する。

## Achievement Conditions
- SV-01でiperf実行結果がServer Report側で1Mbps台になること
- 制限超過パケットは破棄

## Constraints
- SV-02ログイン不可
- SV-01は iperf -c 192.168.20.200 -u -b 5M -t 10 -i 1 のみ実行可
- RT-01のインターフェース設定変更禁止
- 超過パケットは破棄
