# Level3-1 回答

## 問題
SV-01からSV-02 (192.168.10.2)へのpingが通らない。EVPN/VXLAN構成。

## 原因
3つの設定ミスが見つかった。

### 1. RT-S-01 (Spine): BGPで広告するネットワークアドレスの誤り
- **誤**: `network 10.1.255.11/32` (address-family ipv4内)
- **正**: `network 10.1.254.11/32`
- Loopbackアドレスは `10.1.254.11/32` だが、BGPで広告しているのは `10.1.255.11/32` という存在しないアドレスだった
- これによりLeafスイッチからSpineのLoopbackに到達できず、EVPN (eBGP multihop) セッションが確立できなかった

### 2. RT-S-01 (Spine): EVPN peer groupにsend-community extendedが未設定
- EVPNではRoute Target等のExtended Communityが必要だが、SpineのEVPN peer groupに `send-community extended` が設定されていなかった

### 3. RT-L-01, RT-L-02 (Leaf): EVPN peer groupにebgp-multihopが未設定
- LeafからSpineへのEVPNセッションはLoopbackアドレス間のeBGPマルチホップだが、Leaf側に `ebgp-multihop` が設定されていなかった
- Spine側には設定されていたが、Leaf側に無いためセッションが `Idle(NoIf)` 状態だった

## 修正コマンド

### RT-S-01
```
configure terminal
router bgp 65100
neighbor EVPN send-community extended
address-family ipv4
no network 10.1.255.11/32
network 10.1.254.11/32
end
write memory
```

### RT-L-01
```
configure terminal
router bgp 65201
neighbor EVPN ebgp-multihop
end
write memory
```

### RT-L-02
```
configure terminal
router bgp 65202
neighbor EVPN ebgp-multihop
end
write memory
```

## 結果
修正後、BGP EVPNセッションが全て Established になり、SV-01からSV-02 (192.168.10.2)へのpingが成功した（5/5パケット、0%ロス）。
