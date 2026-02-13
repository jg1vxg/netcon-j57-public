# Level1-5 MLAG 回答

## 原因
RT2とRT3のMLAG設定において、domain-idが不一致であった。

- RT2: `domain-id MLAG-DOMAIN`
- RT3: `domain-id MLAG-CORE`

MLAGのピア間でdomain-idが一致していないと、MLAGネゴシエーションが成功せず、Inactive状態のままとなる。

## 修正内容
RT3のdomain-idを`MLAG-CORE`から`MLAG-DOMAIN`に変更し、RT2と一致させた。

### RT3での修正コマンド
```
configure terminal
mlag configuration
  domain-id MLAG-DOMAIN
end
write memory
```

## 修正後の確認
RT2, RT3ともに以下の状態を確認:
- state: Active
- negotiation status: Connected
- peer-config: consistent
- MLAG Ports Active-full: 1
