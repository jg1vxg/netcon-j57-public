お世話になっております。

この問題ではSLURMファイルのASN typoとrpki-clientのキャッシュ失効が原因でトラブルが発生していました。

## 原因

1. **SLURMファイルのASN typo**: `/usr/local/etc/slurm.json` で 192.168.20.0/24 の ASN が `6520` と記載されていた（正しくは `65200`）。このため、ROAバリデーションで192.168.20.0/24がinvalidと判定され、BGPルートが拒否されていた。

2. **rpki-clientのキャッシュ失効**: ラボ環境を数ヶ月放置していたため、rpki-clientのキャッシュデータが古くなり、CRL期限切れなどで有効なROAデータが取得できなくなっていた。stayrtrが古いデータ（3件のみ）を配信していた。

## 手順

### 1. SLURMファイルの修正 (ROA-Cache-Server)
```
sed -i 's/"asn": 6520,/"asn": 65200,/' /usr/local/etc/slurm.json
```

変更前: `"asn": 6520`
変更後: `"asn": 65200`

### 2. rpki-clientの再実行 (ROA-Cache-Server)
```
rpki-client -v
```
約10分かかり、796,958ユニークVRPエントリを取得。

### 3. stayrtrの再起動 (ROA-Cache-Server)
```
/usr/local/bin/restart_stayrtr
```
新しいROAデータ（796,960 total prefixes）で再起動。

### 確認結果

RT-01のvalidation session:
```
Session                                  State   Flaps     Uptime #IPv4/IPv6 records
172.16.40.1                              Up          3   00:09:09 632471/164487
```

SV-01からのping確認:
```
SV-01:~# ping -c 3 192.168.20.1
3 packets transmitted, 3 received, 0% packet loss

SV-01:~# ping -c 3 192.168.30.1
3 packets transmitted, 3 received, 0% packet loss
```
