# Level1-14 DNS/DNSSEC Problem

## Problem Statement
社内DNS。broken.testだけ名前解決ができない。good.testは正常。
DNSSEC検証有効のunbound使用。

## Nodes
- client: DNSクエリ送信
- unbound: DNSキャッシュリゾルバ (DNSSEC検証有効)
- auth-dns: broken.testおよびgood.testゾーンの権威DNSサーバー

## Achievement Conditions
- clientからgood.testとbroken.testの両方にNOERROR

## Constraints
- client resolved設定変更禁止
- unbound設定変更禁止

## Notes
- unbound: pkill unboundで終了→自動再起動
- /etc/default/faketimeでシステム時刻オフセット設定可能
- source /etc/default/faketime で反映
