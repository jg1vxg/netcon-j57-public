## 問題の原因

RT-01でiBGP ECMPが成立しない原因が2つありました。

### 原因1: RT-01にiBGP maximum-pathsが未設定
IOS XRではデフォルトでiBGPマルチパスが無効であり、明示的に`maximum-paths ibgp`を設定する必要があります。

### 原因2: IGPメトリックの不一致
RT-02（IOS XR）のLoopback0のOSPFコストがデフォルトで1、RT-03（Juniper cRPD）のlo0.0のOSPFコストがデフォルトで0でした。これにより、RT-01からの各ネクストホップへのIGPメトリックが異なり（2.2.2.2へはメトリック2、3.3.3.3へはメトリック1）、iBGPマルチパスの条件（等コスト）を満たしませんでした。

## 実施した設定

### RT-01（IOS XR）
```
router bgp 65100
 address-family ipv4 unicast
  maximum-paths ibgp 2
```

### RT-03（Juniper cRPD）
```
set protocols ospf area 0 interface lo0.0 metric 1
```

## 確認結果

RT-01のルーティングテーブル:
```
B    192.168.200.0/24 [200/0] via 2.2.2.2
                      [200/0] via 3.3.3.3
```

BGPテーブルで両パスが`multipath`フラグ付きで表示されることを確認しました。
