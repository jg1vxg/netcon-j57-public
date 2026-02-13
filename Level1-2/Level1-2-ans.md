## 手順

### 1. /etc/hoge/hoo.barの編集

RT-01において、SV-03（192.168.20.200）への通信を妨げている設定が2つ見つかりました。

1. **Null0への静的ルート**: `ip route 192.168.20.200/32 Null0` が設定されており、192.168.20.200宛のパケットがすべて破棄されていた。
2. **ACL（アクセスリスト）**: `ip access-list standard 10` で `deny host 192.168.20.200` が設定され、Ethernet2のinbound方向に適用されていた。これにより、SV-03からの応答パケットも破棄されていた。

### RT-01での修正コマンド

```
configure terminal
no ip route 192.168.20.200/32 Null0
interface Ethernet2
no ip access-group 10 in
exit
no ip access-list standard 10
end
write memory
```

### 確認結果

SV-01 から 192.168.20.200 への ping が成功することを確認しました。

```
SV-01:~# ping -c 3 192.168.20.200
PING 192.168.20.200 (192.168.20.200) 56(84) bytes of data.
64 bytes from 192.168.20.200: icmp_seq=1 ttl=63 time=1.60 ms
64 bytes from 192.168.20.200: icmp_seq=2 ttl=63 time=1.06 ms
64 bytes from 192.168.20.200: icmp_seq=3 ttl=63 time=0.909 ms

--- 192.168.20.200 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms
rtt min/avg/max/mdev = 0.909/1.191/1.604/0.298 ms
```
