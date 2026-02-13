# Level2-10 回答

## 問題分析

SV-01(192.168.10.100) から SV-02(192.168.20.200) への ping が不可。

### ネットワーク構成
- RT-01 (AS 65001): SV-01側ルータ、OSPF + BGP
- RT-02 (AS 65002): 中継ルータ、OSPF + BGP
- RT-03: 中継ルータ、OSPFのみ
- RT-04: SV-02側ルータ、OSPFのみ

### 発見した問題点

1. **RT-01 Gi4 (→RT-03方向) に outbound ACL "To_R3"**: ICMP を全て deny
   - RT-01からRT-03方向へのICMPトラフィックがブロックされる

2. **RT-04 Gi4 (←RT-03方向) に inbound ACL "From_R3"**: ICMP を全て deny
   - RT-03からRT-04方向へのICMPトラフィックがブロックされる

3. **RT-04 Gi3 (←RT-02方向) に uRPF (ip verify source)**:
   - RT-02から直接来るパケットのソースアドレスがGi3経由でルーティングされていないとドロップされる

4. **RT-02がBGPで受け取った経路をOSPFに再配布していない**:
   - RT-04がRT-02経由で192.168.10.0/24の経路を持たず、uRPFが失敗

5. **RT-02がOSPF経路をBGPに再配布していない**:
   - RT-01がBGP経由で192.168.20.0/24の経路を持たず、RT-03方向(ACLで遮断)にルーティング

## 解決策

### RT-02の設定変更

```
configure terminal
router bgp 65002
 redistribute ospf 57 match internal external 1 external 2
router ospf 57
 redistribute bgp 65002 subnets metric 1 metric-type 1
end
```

**目的**:
- OSPF→BGP再配布: RT-01がBGP経由で192.168.20.0/24を学習し、RT-02経由でルーティング（RT-03方向のACL回避）
- BGP→OSPF再配布: RT-04がOSPF経由で192.168.10.0/24をRT-02(Gi3)経由で学習し、uRPFをパス

### RT-03の設定変更

```
configure terminal
interface GigabitEthernet2
 ip ospf cost 100
interface GigabitEthernet3
 ip ospf cost 100
interface GigabitEthernet4
 ip ospf cost 100
end
```

**目的**: RT-03経由のOSPFパスコストを増加させ、RT-04が192.168.10.0/24の経路としてRT-02(Gi3)を優先するようにする。これによりuRPFチェックが通過する。

## 結果

トラフィックパス:
- 往路: SV-01 → RT-01 → RT-02(BGP) → RT-04(Gi3) → SV-02
- 復路: SV-02 → RT-04 → RT-02(Gi3, OSPF) → RT-01(BGP) → SV-01

```
SV-01:~# ping -c 5 192.168.20.200
PING 192.168.20.200 (192.168.20.200) 56(84) bytes of data.
64 bytes from 192.168.20.200: icmp_seq=1 ttl=61 time=1.19 ms
64 bytes from 192.168.20.200: icmp_seq=2 ttl=61 time=1.15 ms
64 bytes from 192.168.20.200: icmp_seq=3 ttl=61 time=1.20 ms
64 bytes from 192.168.20.200: icmp_seq=4 ttl=61 time=1.15 ms
64 bytes from 192.168.20.200: icmp_seq=5 ttl=61 time=1.21 ms

--- 192.168.20.200 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4004ms
```

0% packet loss達成。
