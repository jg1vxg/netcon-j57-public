お世話になっております。

この問題では、RT01（Linuxルーター）のnf_conntrack_maxが100と極めて小さい値に設定されており、200件の同時DNSクエリ（UDP/53）がそれぞれ個別のNAPTセッションを生成してconntrackテーブルが溢れ、一部のDNSクエリがドロップされていました。

## 原因

1. **RT01のconntrackテーブルサイズ制限**: `net.netfilter.nf_conntrack_max = 100` と設定されており、200件の同時UDPクエリ転送に対して不足。dmesgに`nf_conntrack: table full, dropping packet`のエラーが出力されていた。
2. **DNS01（Unbound）がUDP/53で外部DNSへクエリを転送**: 各クエリが個別のUDPセッション（conntrackエントリ）を消費するため、同時クエリ数がconntrack上限を超過。

## 対処

Unboundの外部DNS転送をUDP/53からDNS over TLS（DoT, TCP/853）に変更し、単一のTLS接続で全クエリを多重化することでconntrackエントリの消費を大幅に削減しました。

### 1. RT01: iptablesにDoT（TCP/853）の許可ルールを追加

```bash
sudo iptables -I FORWARD 3 -i ens2 -s 192.168.1.0/24 -p tcp --dport 853 -j ACCEPT
```

RT01のFORWARDチェーンはデフォルトDROPポリシーで、UDP/53, TCP/80, TCP/443, ICMPのみ許可されていたため、TCP/853を追加。

### 2. DNS01: Unboundの転送設定をDoTに変更

`/etc/unbound/unbound.conf` のforward-zone設定を変更:

変更前:
```
forward-zone:
    name: "."
    forward-addr: 203.0.113.53
```

変更後:
```
forward-zone:
    name: "."
    forward-tls-upstream: yes
    forward-addr: 203.0.113.53@853#external-dns.example.com
```

外部DNSサーバーにはDoT（TLS/853）のサービスが稼働しており、CA証明書は`/etc/unbound/certs/ca.pem`として準備済みでした。設定変更後、`unbound-control reload`で反映。

### 3. 検証

clientでdns-testを実行し、200/200件成功を確認:
```
Result: 200 / 200
```
