# Level2-1 回答

## 問題
SV-01(192.168.10.100)からSV-02(192.168.20.200)へのpingが通らない。RT-02の設定のみ修正可能。

## 原因分析
RT-03のEthernet1（RT-01向け）にICMPをブロックするACL（ICMP-Filter）がoutbound方向に適用されている。
- `ip access-list ICMP-Filter`: 10 deny icmp any any / 20 permit ip any any
- `interface Ethernet1`: ip access-group ICMP-Filter out

このため、SV-02からSV-01への応答パケット（ICMP echo reply）がRT-03のEthernet1を経由してRT-01に戻る際にブロックされる。

## 解決策
RT-02にスタティックルートを追加し、OSPFで再配送することで、RT-03がSV-01宛の通信をRT-02経由（Ethernet2）で送信するようにした。
/25のより詳細なプレフィックスを使うことで、RT-03の既存のOSPFルート（192.168.10.0/24）よりもロンゲストマッチで優先される。

## RT-02に適用した設定

```
configure terminal
ip route 192.168.10.0/25 10.0.12.1
ip route 192.168.20.128/25 10.0.23.3
router ospf 57
redistribute static
exit
exit
write memory
```

## 結果
- SV-01からSV-02(192.168.20.200)へのping: 5/5パケット成功、0% loss
- 往路: SV-01 → RT-01 → RT-03 → SV-02（直接パス、ACLはinbound方向には無し）
- 復路: SV-02 → RT-03 → RT-02 → RT-01 → SV-01（ACLのあるEthernet1を回避）

```
SV-01:~# ping -c 5 192.168.20.200
PING 192.168.20.200 (192.168.20.200) 56(84) bytes of data.
64 bytes from 192.168.20.200: icmp_seq=1 ttl=61 time=2.41 ms
64 bytes from 192.168.20.200: icmp_seq=2 ttl=61 time=2.41 ms
64 bytes from 192.168.20.200: icmp_seq=3 ttl=61 time=2.35 ms
64 bytes from 192.168.20.200: icmp_seq=4 ttl=61 time=2.37 ms
64 bytes from 192.168.20.200: icmp_seq=5 ttl=61 time=2.44 ms

--- 192.168.20.200 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4005ms
rtt min/avg/max/mdev = 2.345/2.394/2.443/0.034 ms
```
