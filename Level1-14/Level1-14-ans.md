# Level1-14 解答

## 原因
unboundサーバーの `/etc/default/faketime` に `FAKETIME="-7d"` が設定されており、unboundのシステム時刻が実際より7日前にずれていた。このため、broken.testゾーンのRRSIG署名の検証時に、unboundから見ると署名の開始時刻(inception)が未来の日付となり、DNSSEC検証が失敗してSERVFAILが返されていた。good.testはunbound設定で`domain-insecure: "good.test"`となっておりDNSSEC検証がスキップされるため影響を受けなかった。

## 修正手順

### unboundノードで実施

1. faketimeの設定を修正（時刻オフセットを0に変更）:
```bash
echo 'FAKETIME="+0d"' > /etc/default/faketime
source /etc/default/faketime
```

2. unboundを再起動（キャッシュクリア含む）:
```bash
pkill -9 unbound
```
※ 自動再起動スクリプトにより自動的に再起動される

## 検証結果
修正後、clientから両方のドメインでNOERRORを確認:
- `dig @10.0.0.10 good.test` → NOERROR (A: 192.0.2.1)
- `dig @10.0.0.10 broken.test` → NOERROR (A: 192.0.2.100, ad flag付き)
