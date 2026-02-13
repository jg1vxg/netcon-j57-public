# Level3-6: DNS負荷問題

## 問題文
小規模オフィスのネットワーク管理者。ユーザー数増加で一部のDNSクエリが正常に解決できない。
業務時間帯（DNSクエリが多い時間帯）に問題が顕著。

## トポロジ
```
Internet
    |
External DNS (203.0.113.53, port53)
    |
RT05 - Linux Router
  ens3: 203.0.113.1
  NAPT / iptables
  ens7: 192.168.1.1
    |
Internal Network (192.168.1.0/24)
    |           |
DNS01         Client
(Unbound)     192.168.1.101
192.168.1.53
```

## 達成条件
client上で`dns-test`コマンドを実行し、200/200件成功すること

## 制約
- external-dnsの設定を変更しないこと
- clientの/etc/resolv.confを変更しないこと
- rt01ではiptables以外のコマンドでホストに変更を加えないこと

## 補足
- dns-testは負荷試験スクリプト（200件のDNSクエリを同時送信）
- 起動直後はResult 0/200の場合あり。少し待ってから再実行
