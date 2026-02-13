お世話になっております。

## 原因

この問題では2つの設定不備が原因でした。

### 原因1: RT-L-03のAnycast Gateway設定ミス
RT-L-03のVlan10インターフェースで`ip address 192.168.10.254/24`（通常のIPアドレス）が設定されていましたが、正しくは`ip address virtual 192.168.10.254/24`（VARP仮想IPアドレス）である必要がありました。
この結果、RT-L-03配下のSV-03がGWにARP解決した際、VARP仮想MACアドレス(aa:bb:cc:00:02:54)ではなくRT-L-03のシステムMACが返され、全サーバのGW宛先MACアドレスが統一されていませんでした。

### 原因2: 全LeafでBGP VRFセクションにRD(Route Distinguisher)が未設定
`router bgp`の`vrf l3vni-3000`セクションにRDが設定されていなかったため、EVPN Type-5 IP Prefixルート（サブネット単位の経路広告）が生成されませんでした。
Type-5ルートがないと、MACアドレスが学習されていないリモートサーバへのL3ルーティング（異なるVLAN間通信）ができません。`clear mac address-table dynamic`後にSV-01からSV-02へpingが通らなかったのはこのためです。
SV-02からSV-01へ通信した後や、同セグメントのSV-03と通信した後に異なるセグメントへの通信ができるようになったのは、その通信によりMAC学習が行われType-2 MAC-IPルートが広告され、/32ホストルートがVRFに追加されたためです。

## 手順

### 1. RT-L-03: Vlan10のIPアドレスをvirtualに変更

```
configure terminal
interface Vlan10
  no ip address 192.168.10.254/24
  ip address virtual 192.168.10.254/24
end
write memory
```

変更前: `ip address 192.168.10.254/24`
変更後: `ip address virtual 192.168.10.254/24`

### 2. 全Leaf (RT-L-01〜04): BGP VRFセクションにRDを追加

各LeafのBGP VRFセクションに、Leafごとにユニークなrd(Route Distinguisher)を設定し、EVPN Type-5 IP Prefixルートの生成を有効化しました。

RT-L-01:
```
configure terminal
router bgp 65201
  vrf l3vni-3000
    rd 10.1.254.21:3000
end
write memory
```

RT-L-02:
```
configure terminal
router bgp 65202
  vrf l3vni-3000
    rd 10.1.254.22:3000
end
write memory
```

RT-L-03:
```
configure terminal
router bgp 65203
  vrf l3vni-3000
    rd 10.1.254.23:3000
end
write memory
```

RT-L-04:
```
configure terminal
router bgp 65204
  vrf l3vni-3000
    rd 10.1.254.24:3000
end
write memory
```

### 3. 検証

全Leafで`clear mac address-table dynamic`を実行後、全SVのARPキャッシュもクリアした上で：

- SV-01 → SV-02 (192.168.20.2): 5/5 成功、0% packet loss
- SV-01 → SV-04 (192.168.20.4): 5/5 成功、0% packet loss

全サーバのGW宛先MACアドレス: aa:bb:cc:00:02:54 (統一済み)
