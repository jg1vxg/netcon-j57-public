# Level1-6 VARP 回答

## 原因

RT3に2つの設定不備があった。

### 問題1: MLAG domain-idの不一致
- RT2: `domain-id MLAG-DOMAIN`
- RT3: `domain-id MLAG-CORE` (誤り)

domain-idが異なるためMLAGピアリングが確立できず、MLAGがInactive状態になっていた。これによりRT3側のPort-Channel10にVlan10のトラフィックが流れず、Vlan10インターフェースがlowerlayerdownになっていた。

### 問題2: VARP仮想IPアドレスの誤り
- RT2: `ip virtual-router address 10.0.10.1` (正しい)
- RT3: `ip virtual-router address 10.0.10.254` (誤り)

RT1のデフォルトゲートウェイである10.0.10.1がRT3のVARP仮想アドレスに設定されていなかった。

## RT3への設定変更

```
configure terminal
mlag configuration
  domain-id MLAG-DOMAIN
  exit
interface Vlan10
  no ip virtual-router address 10.0.10.254
  ip virtual-router address 10.0.10.1
  exit
end
write memory
```

## 修正後の確認結果

### show ip virtual-router (RT2)
- Vl10: Virtual IP 10.0.10.1, Protocol U, State **active**

### show ip virtual-router (RT3)
- Vl10: Virtual IP 10.0.10.1, Protocol U, State **active**

### MLAG Status (両方)
- state: Active
- negotiation status: Connected
- peer-config: consistent

### RT1からのping (10.0.10.1)
- 5 packets transmitted, 5 received, 0% packet loss
- ARP: 10.0.10.1 -> fefe.fefe.0fef (Virtual MAC正常)
