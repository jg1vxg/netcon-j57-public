# Level3-10: SRv6 (uSID) L3VPN 回答

## 原因

2つの問題がありました。

### 問題1: IS-IS エリアIDの不一致（RT-01がRT-02/RT-03と異なるエリア）

- RT-01: `net 49.0000.0000.0000.0001.00`（エリア0000）
- RT-02: `net 49.0001.0000.0000.0002.00`（エリア0001）
- RT-03: `net 49.0001.0000.0000.0003.00`（エリア0001）

全ルータが`is-type level-1`のため、Level-1隣接はエリアが一致する必要がある。RT-01はRT-02と異なるエリアであったため、IS-IS隣接が確立できず、IPv6アンダーレイの到達性がなかった。

### 問題2: SRv6 uSIDロケータプレフィックスのブロック不一致

- RT-01: `prefix 1:1:1::/48`（ブロック: `0001:0001`）
- RT-02: `prefix 2:2:2::/48`（ブロック: `0002:0002`）
- RT-03: `prefix 3:3:3::/48`（ブロック: `0003:0003`）

SRv6 uSIDでは、同一ドメイン内の全ルータが同じ32ビットブロックプレフィックスを共有する必要がある。各ルータのブロックが異なっていたため、BGP VPNルートに付与されたSRv6 SID情報をヘッドエンドルータが正しく処理できず、SRv6カプセル化（H.Encaps.Red）が適用されなかった。

## 修正内容

### RT-01:

```
configure terminal
router isis 1
  no net 49.0000.0000.0000.0001.00
  net 49.0001.0000.0000.0001.00
commit

segment-routing
  srv6
    locators
      locator J57
        prefix fcbb:bb00:1::/48
commit
end
```

### RT-02:

```
configure terminal
segment-routing
  srv6
    locators
      locator J57
        prefix fcbb:bb00:2::/48
commit
end
```

### RT-03:

```
configure terminal
segment-routing
  srv6
    locators
      locator J57
        prefix fcbb:bb00:3::/48
commit
end
```

## 修正後の確認

SV-01からSV-02（200.200.200.1）へのping成功:
```
SV-01:~# ping -c 5 200.200.200.1
5 packets transmitted, 5 received, 0% packet loss
rtt min/avg/max/mdev = 1.559/1.884/2.597/0.390 ms
```

修正後、BGP VPNv4ルートにSRv6ヘッドエンド情報が正しく表示される:
```
SRv6 Headend: H.Encaps.Red [f3216], SID-list {fcbb:bb00:3:e000::}
```
