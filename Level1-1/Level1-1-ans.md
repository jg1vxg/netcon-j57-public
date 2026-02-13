お世話になっております。○○です。

この問題ではACL_SUBNETの設定において、192.168.10.0/24のネットワークを許可するためのマスク表記が誤っていたことが原因でトラブルが発生したと考えられます。

元の設定では `permit 192.168.10.0 255.255.255.0` となっており、255.255.255.0はサブネットマスクであり、ワイルドカードマスク(逆マスク)ではありません。この表記ではArista EOSにおいて「discontiguous IP mask not supported」の警告が発生し、ACLが正しく機能しませんでした。

そのため、以下のように設定を変更し、PC-01からPC-02へのping通信が正しく動くことを確認いたしました。
確認のほどよろしくお願いします。

## 手順

### 1. RT-01のACL設定修正

```
configure terminal
ip access-list standard ACL_SUBNET
no 10
10 permit 192.168.10.0/24
end
write memory
```

### 変更内容
- 変更前: `10 permit 192.168.10.0 255.255.255.0` （不正なマスク表記）
- 変更後: `10 permit 192.168.10.0/24` （CIDR表記による正しいネットワーク指定）

### 2. 疎通確認

PC-01からPC-02（192.168.20.10）へのping確認:
```
PC-01:~# ping -c 3 192.168.20.10
PING 192.168.20.10 (192.168.20.10) 56(84) bytes of data.
64 bytes from 192.168.20.10: icmp_seq=1 ttl=63 time=1.67 ms
64 bytes from 192.168.20.10: icmp_seq=2 ttl=63 time=1.21 ms
64 bytes from 192.168.20.10: icmp_seq=3 ttl=63 time=0.985 ms

--- 192.168.20.10 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2002ms
```
