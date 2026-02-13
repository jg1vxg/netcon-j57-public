## 原因
RT-02のBGP設定に2つの問題があった：

1. **RT-01とのAS番号不一致**: RT-01(AS 65010)はRT-02を`remote-as 65020`として設定しているが、RT-02の実際のASNは65002であり、RT-02側もRT-01を`remote-as 65001`と設定していた（正しくは65010）。これによりBGPネイバーが確立できなかった。

2. **next-hop-selfの未設定**: eBGPで中継する際、next-hopが書き換わらないと他ルータからの到達性に問題が生じる可能性がある。

## 修正内容（RT-02のみ）

```
configure terminal
router bgp 65002
 no neighbor 10.0.12.1
 neighbor 10.0.12.1
  remote-as 65010
  local-as 65020 no-prepend replace-as
  address-family ipv4 unicast
   next-hop-self
   route-policy BGP-IN-ALL in
   route-policy BGP-OUT-ALL out
 neighbor 10.0.23.3
  address-family ipv4 unicast
   next-hop-self
 commit
```

### 修正のポイント
- `remote-as 65010`: RT-01の正しいASN（65001→65010に修正）
- `local-as 65020 no-prepend replace-as`: RT-01がRT-02をAS 65020として期待しているため、RT-01に対してAS 65020として振る舞う。`no-prepend replace-as`によりAS-PATHにRT-02の実ASN(65002)が二重に入ることを防ぐ
- `next-hop-self`: 両方のネイバーに設定し、経路広告時のnext-hopを自身に書き換え

## 検証結果

### Ping (SV-01 → SV-02)
```
5 packets transmitted, 5 received, 0% packet loss
```

### Traceroute
```
SV-01 → RT-01(192.168.10.1) → RT-02(10.0.12.2) → RT-03(10.0.23.3) → RT-04(10.0.34.4) → SV-02(192.168.20.200)
```

### BGP Summary (RT-02)
- 10.0.12.1 (RT-01, AS 65010): Established, 1 prefix received
- 10.0.23.3 (RT-03, AS 65003): Established, 1 prefix received
