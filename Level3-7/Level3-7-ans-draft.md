# Level3-7: Nokia SR Linux gnmic YAML修正 回答案

## 原因

前任者の gnmic 設定ファイル（YAML）に2つのパスエラーがありました。

### SET ファイル (set-ospf-intLo-gnmic.yml) のエラー

1. **OSPF instance が欠落**: パスが `protocols/ospf/area[...]` となっていたが、
   Nokia SR Linux の YANG スキーマでは `protocols/ospf/instance[name=main]/area[...]` と
   instance レベルが必要。エラー: `unknown element 'area'. Options are [instance]`

2. **ワイルドカード使用**: `[name=*]`, `[area-id=*]`, `[interface-name=*]` を使用していたが、
   gNMI set 操作では具体的な値を指定する必要がある。
   正しくは: `[name=default]`, `[area-id=0.0.0.0]`, `[interface-name=lo0.0]`

### GET ファイル (get-route-by-ospf-gnmic.yml) のエラー

1. **パス構造エラー**: `route-table/route/` としていたが、SR Linux では
   `route-table/ipv4-unicast/route` が正しい。
   エラー: `unknown element 'route'. Options are [ipv4-unicast, ipv6-unicast, ...]`

2. **OSPF フィルタ欠落**: 全ルートを表示するパスで、OSPF受信経路のみに絞り込みができていなかった。
   `route[route-type=ospfv2]` でフィルタリングが必要。

## 修正内容

### set-ospf-intLo-gnmic.yml の修正

変更前:
```yaml
set-replace-path:
  - /network-instance[name=*]/protocols/ospf/area[area-id=*]/interface[interface-name=*]/admin-state/
```

変更後:
```yaml
set-replace-path:
  - /network-instance[name=default]/protocols/ospf/instance[name=main]/area[area-id=0.0.0.0]/interface[interface-name=lo0.0]/admin-state
```

### get-route-by-ospf-gnmic.yml の修正

変更前:
```yaml
get-path:
  - /network-instance[name=default]/route-table/route/
```

変更後:
```yaml
get-path:
  - /network-instance[name=default]/route-table/ipv4-unicast/route[route-type=ospfv2]
```

## 修正後の確認

SET実行:
```
SV-01:~$ gnmic --config set-ospf-intLo-gnmic.yml set
```
→ RT-01, RT-02 の lo0.0 が OSPF area 0 に追加される

GET実行:
```
SV-01:~$ gnmic --config get-route-by-ospf-gnmic.yml get
```
→ RT-01 の OSPF ルートテーブルから 10.10.10.2/32（RT-02のLoopback）のみが表示される

## 補足

- OSPF インスタンス名: `main`（gnmic get で確認）
- ルーター ID: RT-01=10.10.10.1, RT-02=10.10.10.2
- OSPF area: 0.0.0.0
- gNMI ポート: 57400（デフォルト）
- ターゲットアドレス: RT-01=172.16.0.251, RT-02=172.16.0.252（変更不要）
