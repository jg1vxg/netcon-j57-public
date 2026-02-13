# Level3-7 回答 (ドラフト)

## 問題概要
RT-01とRT-02間でOSPFが動作しており、各ルーターのLoopback (lo0.0) をOSPF area 0に追加する必要がある。
SV-01上のgnmic設定ファイル2つにエラーがあり、修正が必要。

## 修正内容

### 1. set-ospf-intLo-gnmic.yml の修正

**元のファイル:**
```yaml
set-replace-path:
  - /network-instance[name=*]/protocols/ospf/area[area-id=*]/interface[interface-name=*]/admin-state/
```

**修正後:**
```yaml
set-replace-path:
  - /network-instance[name=default]/protocols/ospf/instance[name=main]/area[area-id=0.0.0.0]/interface[interface-name=lo0.0]/admin-state
```

**修正箇所 (3点):**
1. パスに `instance[name=main]` が欠落していた（`ospf` と `area` の間に必要）。エラーメッセージ: "unknown element 'area'. Options are [instance]"
2. ワイルドカード `[name=*]`, `[area-id=*]`, `[interface-name=*]` を具体的な値 `[name=default]`, `[area-id=0.0.0.0]`, `[interface-name=lo0.0]` に変更
3. パス末尾の不要なスラッシュ `/` を削除

### 2. get-route-by-ospf-gnmic.yml の修正

**元のファイル:**
```yaml
get-path:
  - /network-instance[name=default]/route-table/route/
```

**修正後:**
```yaml
get-path:
  - /network-instance[name=default]/route-table/ipv4-unicast/route[route-type=srl_nokia-common:ospfv2]
```

**修正箇所 (3点):**
1. `route-table` と `route` の間に `ipv4-unicast` が欠落していた。エラーメッセージ: "unknown element 'route'. Options are [ipv4-unicast, ipv6-unicast, next-hop-group, next-hop, mpls]"
2. OSPF経由の経路のみ表示するためのフィルタ `[route-type=srl_nokia-common:ospfv2]` を追加
3. パス末尾の不要なスラッシュ `/` を削除

## 修正後の完全なファイル

### set-ospf-intLo-gnmic.yml
```yaml
username: admin

common_srl_subscriptions: &common_srl_subs
  skip-verify: true
  insecure: false
  password: NokiaSrl1!

targets:
  172.16.0.251: *common_srl_subs
  172.16.0.252: *common_srl_subs

set-replace-path:
  - /network-instance[name=default]/protocols/ospf/instance[name=main]/area[area-id=0.0.0.0]/interface[interface-name=lo0.0]/admin-state

set-replace-value:
  - enable
```

### get-route-by-ospf-gnmic.yml
```yaml
username: admin

common_srl_subscriptions: &common_srl_subs
  skip-verify: true
  insecure: false
  password: NokiaSrl1!
  encoding: json_ietf

targets:
  172.16.0.251: *common_srl_subs

get-path:
  - /network-instance[name=default]/route-table/ipv4-unicast/route[route-type=srl_nokia-common:ospfv2]
```

## 検証結果

### set コマンド実行結果
```
gnmic --config set-ospf-intLo-gnmic.yml set
```
RT-01 (172.16.0.251) と RT-02 (172.16.0.252) の両方で REPLACE 操作が成功。

### get コマンド実行結果
```
gnmic --config get-route-by-ospf-gnmic.yml get
```
OSPF経由で学習した経路 10.10.10.2/32 (route-type: srl_nokia-common:ospfv2) のみが表示される。
