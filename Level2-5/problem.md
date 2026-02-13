# Level2-5 DHCP Relay Problem

## Problem Statement
新セグメント(192.168.3.0/24)追加。SV03にDHCPでIP割り当てが不可。
SV02がDHCPサーバー。RT03を追加したがDHCPが動かない。

## Achievement Conditions
- `udhcpc -i eth1` でSV03のeth1にSV02(192.168.2.68)からIP割り当て

## Constraints
- SV02以外でDHCPサーバー禁止
- SV02の /etc/kea/kea-dhcp4.conf 変更禁止（調査目的の一時変更は可、提出前に戻す）
- SV02のkea-dhcp4停止＋別DHCPサーバー起動禁止

## Notes
- SV02の /root/readme.txt 参照
