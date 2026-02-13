# Level2-13 回答

## 原因
RT-01のIPv4ルーティングがOSPFv2（`router ospf 1`）で構成されていたが、RT-02とRT-03はOSPFv3の`address-family ipv4`でIPv4ルーティングを行っていた。OSPFv2とOSPFv3は異なるプロトコルであり、相互にネイバーを確立できないため、IPv4のOSPFネイバーが形成されず、IPv4経路の交換ができなかった。

IPv6はOSPFv3（`router ospfv3` + `address-family ipv6`）で正しく構成されていたため、IPv6のみ正常に動作していた。

## 修正内容（RT-01）

### 1. OSPFv2の設定を削除
```
configure terminal
interface Ethernet1
  no ip ospf area 0.0.0.0
interface Ethernet2
  no ip ospf area 0.0.0.0
interface Loopback0
  no ip ospf area 0.0.0.0
no router ospf 1
end
```

### 2. OSPFv3にIPv4アドレスファミリを追加
```
configure terminal
router ospfv3
  address-family ipv4
end
```

### 3. インターフェースにOSPFv3 IPv4を設定
```
configure terminal
interface Ethernet1
  ospfv3 ipv4 area 0.0.0.0
interface Ethernet2
  ospfv3 ipv4 area 0.0.0.0
interface Loopback0
  ospfv3 ipv4 area 0.0.0.0
end
write memory
```

## 修正後の確認
- PC-01からPC-02（192.168.2.2）へのping成功（5/5パケット受信、0%パケットロス）
- IPv4経路がOSPFv3（O3）として学習された：
  - 192.168.1.0/24 via 10.1.2.2 (Ethernet1)
  - 192.168.2.0/24 via 10.1.3.2 (Ethernet2)
- IPv6 OSPFv3ネイバーも引き続き正常動作
