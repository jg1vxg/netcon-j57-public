お世話になっております。チーム9rn5です。

この問題ではRT-01のstatic route「192.0.2.4/32 via 10.0.0.3」により、RT-04宛の戻りトラフィックがRT-03へ転送され、RT-03では「192.0.2.4/32 via Null0」によりブラックホールされていたことが原因でトラブルが発生したと考えられました。

RT-04からRT-01へのpingにおいて、往路（RT-04→RT-02→RT-01）は正常に動作していましたが、復路（RT-01→RT-04）でRT-01がnext-hop 10.0.0.3（RT-03）にパケットを送信し、RT-03がNull0ルートによりパケットを破棄していました。

static routeの追加・変更・削除およびIPアドレスの変更が禁止されているため、RT-01にstatic ARPエントリを設定し、next-hop 10.0.0.3のMACアドレスをRT-02のEthernet1のMACアドレス（0000.5e00.5302）に書き換えることで、L2レベルでRT-01からの戻りトラフィックをRT-02に誘導しました。RT-02はRT-04へのルート（192.0.2.4/32 via 10.2.4.4）を持っているため、正しくRT-04へ転送されます。

そのため、以下のように設定を変更し、pingおよびtracerouteが正しく動くことを確認いたしました。

確認のほどよろしくお願いします。

## 手順

### 1. RT-01でstatic ARPエントリを設定

RT-01のARPテーブルで、next-hop 10.0.0.3のMACアドレスをRT-02のEthernet1のMACアドレスに書き換えます。

```
RT-01# configure terminal
RT-01(config)# arp 10.0.0.3 0000.5e00.5302 arpa
RT-01(config)# end
RT-01# write memory
```

### 2. 確認結果

#### ping確認（RT-04から）
```
RT-04# ping 192.0.2.1 source 192.0.2.4
5 packets transmitted, 5 received, 0% packet loss
```

#### traceroute確認（RT-04から）
```
RT-04# traceroute 192.0.2.1 source 192.0.2.4
 1  10.2.4.2 (RT-02)
 2  192.0.2.1 (RT-01)
```

RT-02を経由してRT-01に到達していることを確認しました。
