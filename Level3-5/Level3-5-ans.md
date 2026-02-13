# Level3-5 解答

## 問題の原因

Spine-01のBGP設定において、address-family evpnとaddress-family ipv4のpeer group activationが逆になっていた。

### 具体的な誤り (Spine-01)

**address-family evpn** にて:
- 誤: `neighbor LEAF activate` (link-local peer group をEVPNで有効化していた)
- 正: `neighbor LEAF-EVPN activate` (loopback peer group をEVPNで有効化すべき)

**address-family ipv4** にて:
- 誤: `no neighbor LEAF activate` (link-local peer group のIPv4を無効化していた)
- 誤: `neighbor LEAF-EVPN activate` (loopback peer group のIPv4を有効化していた)
- 正: `neighbor LEAF activate` + `neighbor LEAF next-hop address-family ipv6 originate`
- 正: `no neighbor LEAF-EVPN activate`

## 修正内容 (Spine-01のみ)

```
configure terminal
router bgp 65057

address-family evpn
  no neighbor LEAF activate
  neighbor LEAF-EVPN activate
  exit

address-family ipv4
  neighbor LEAF activate
  neighbor LEAF next-hop address-family ipv6 originate
  no neighbor LEAF-EVPN activate
  exit

end
write memory
```

## 解説

- LEAF peer group: IPv6 link-local addressを使ったunderlay BGPピアリング（Et1/Et2/Et3経由）→ address-family ipv4で有効化すべき
- LEAF-EVPN peer group: Loopback0のIPv4 addressを使ったEVPN overlay BGPピアリング（ebgp-multihop）→ address-family evpnで有効化すべき
- 元の設定ではこの2つが逆になっていたため、underlayのIPv4ルーティングが成立せず、Loopback間の到達性がなく、EVPN overlayも確立できなかった

## 修正後の確認結果

### Spine-01 show bgp summary
- 6 peers all Established (3 L2VPN EVPN + 3 IPv4 Unicast)

### Ping テスト (SV-01から)
- SV-01 → SV-02 (192.168.20.2): 成功
- SV-01 → SV-03 (192.168.30.2): 成功
- SV-01 → SV-02 (2001:db8:cafe:c02::2): 成功
- SV-01 → SV-03 (2001:db8:cafe:c03::2): 成功
