# Level1-2

## Problem
SV-01 から SV-03 の IP アドレス 192.168.20.200 に対して ping が通りません。
SV-02 の IP アドレス 192.168.20.100 に対しては問題ありません。

RT-01 の設定を修正して、ping が通るようにしてください。

## Network Topology
- SV-01 (Eth1, 192.168.10.0/24, .100) -- Eth1 -- RT-01 -- Eth2 -- SW-01
- SW-01 connects to SV-02 (192.168.20.100) and SV-03 (192.168.20.200)
- Network 192.168.20.0/24 on SW-01 side

## Expected Result
SV-01:~# ping -c 5 192.168.20.200
5 packets transmitted, 5 received, 0% packet loss

## Constraints
- Do not add interfaces or change existing interface IP addresses
- Do not use mgmt port for packet forwarding
