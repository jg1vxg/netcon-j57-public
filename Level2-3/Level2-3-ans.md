## 問題
RT-01でGi3から送信されるUDPパケットを1Mbps程度に制限しようとしているが想定通り動作しない。

## 原因
policy-map `PM-UDP-1M` の police設定で `exceed-action transmit` となっており、制限を超過したパケットも転送されていた。

## 修正内容
`exceed-action transmit` を `exceed-action drop` に変更した。

### 修正前
```
policy-map PM-UDP-1M
 class CM-UDP
  police 1000000 125000 conform-action transmit exceed-action transmit
```

### 修正後
```
policy-map PM-UDP-1M
 class CM-UDP
  police 1000000 125000 conform-action transmit exceed-action drop
```

### 実行したコマンド
```
configure terminal
policy-map PM-UDP-1M
 class CM-UDP
  no police 1000000 125000 conform-action transmit exceed-action transmit
  police 1000000 125000 conform-action transmit exceed-action drop
end
```

## 検証結果
SV-01からiperf実行:
```
iperf -c 192.168.20.200 -u -b 5M -t 10 -i 1
```

Server Report:
```
[  1] 0.0000-9.8463 sec  1.25 MBytes  1.07 Mbits/sec   0.063 ms 3568/4463 (80%)
```

Server Report側で1.07 Mbits/secとなり、1Mbps台に制限されていることを確認。超過パケット（80%）は破棄されている。
