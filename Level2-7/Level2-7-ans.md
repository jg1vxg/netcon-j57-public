# Level2-7 OSPF Path Selection 報告書

## 1. 問題概要

SV-01から10.1.0.1へのtracerouteが4hop（SV-01→RT-01→RT-02→RT-03→RT-04）となっており、RT-02経由の経路が選択されている。これを3hop（SV-01→RT-01→RT-03→RT-04）に変更する必要がある。

## 2. ネットワーク構成

- **SV-01** (10.0.10.2) -- Ethernet3 -- **RT-01** (10.0.10.1)
- **RT-01** (10.0.1.0) -- Ethernet1/P2P -- **RT-02** (10.0.1.1) [OSPF Area 0]
- **RT-01** (10.0.2.0) -- Ethernet2/P2P -- **RT-03** (10.0.2.1) [OSPF Area 0]
- **RT-02** -- BGP -- **RT-03** (AS65002/AS65003)
- **RT-03** -- BGP -- **RT-04** (AS65003/AS65004)
- **RT-04**: Loopback1 10.1.0.1/24（宛先ネットワーク）
- 機器: Arista cEOSLab (EOS-4.34.3M)

## 3. 原因分析

### 3.1 調査結果

RT-01のOSPF外部LSAデータベースを確認したところ、10.1.0.0/24の経路が2つのASBRから広報されていた。

| 広報元 | Router-ID | Metric Type | Metric | 経由インターフェース |
|--------|-----------|-------------|--------|---------------------|
| RT-02  | 10.0.0.2  | Type-1 (E1) | 1000   | Ethernet1 (cost 10) |
| RT-03  | 10.0.0.3  | Type-2 (E2) | 1      | Ethernet2 (cost 10) |

### 3.2 根本原因

**OSPFの外部経路メトリックタイプの不一致**が原因である。

OSPFにおいて、外部経路のパス選択ルールは以下の通り：
1. **E1（Type-1）経路はE2（Type-2）経路より常に優先される**
2. E1同士の場合は「外部メトリック＋内部コスト」で比較
3. E2同士の場合は外部メトリックのみで比較

RT-02はBGPから受けた10.1.0.0/24をOSPFにメトリックタイプ1（E1）、メトリック1000で再配布していた。
一方、RT-03はデフォルトのメトリックタイプ2（E2）、メトリック1で再配布していた。

E1がE2より常に優先されるため、RT-03のメトリック値が小さいにもかかわらず、RT-01はRT-02経由のE1経路を選択していた。

### 3.3 補足事項：max-metric router-lsa external-lsa

RT-01およびRT-03の両方に `max-metric router-lsa external-lsa on-startup wait-for-bgp` が設定されていた。この設定により、RT-01のRouter-LSAは最大メトリック（65535）で広報され、外部LSAも16711680のメトリックで広報される状態であった。BGP収束完了を待つ設定だが、BGPが動作していないRT-01では条件が満たされず、永続的にmax-metricが有効のままとなっていた。

## 4. 実施した設定変更

### 4.1 RT-03での設定変更

RT-03において、BGPからOSPFへの再配布時にメトリックタイプをType-1に変更し、メトリック値を100に設定した。

```
! 新規route-mapの作成
route-map BGP_TO_OSPF permit 10
   set metric-type type-1
   set metric 100

! OSPF再配布設定の変更
router ospf 3
   no redistribute bgp
   redistribute bgp route-map BGP_TO_OSPF
   no max-metric router-lsa external-lsa on-startup wait-for-bgp
   no max-metric router-lsa
```

### 4.2 RT-01での設定変更

RT-01において、max-metric設定を削除した。BGPが動作していないRT-01では `wait-for-bgp` 条件が永遠に満たされず、max-metricが恒久的に有効になっていたため。

```
router ospf 1
   no max-metric router-lsa external-lsa on-startup wait-for-bgp
   no max-metric router-lsa
```

## 5. 設定変更後の状態

### 5.1 RT-01の経路テーブル

```
O E1     10.1.0.0/24 [110/110]
           via 10.0.2.1, Ethernet2
```

RT-03経由（Ethernet2）で経路が選択されている。
- RT-03のE1メトリック: 100（外部）+ 10（内部コスト）= 110
- RT-02のE1メトリック: 1000（外部）+ 10（内部コスト）= 1010

### 5.2 OSPF外部LSAデータベース（RT-01で確認）

```
10.1.0.0/24 from RT-02 (10.0.0.2): Type-1, Metric 1000  ← RT-02からの経路は受信継続
10.1.0.0/24 from RT-03 (10.0.0.3): Type-1, Metric 100   ← 優先される経路
```

RT-02からの経路もOSPFデータベースに存在しており、受信は維持されている。

### 5.3 traceroute結果（SV-01から実行）

```
traceroute to 10.1.0.1 (10.1.0.1), 30 hops max, 46 byte packets
 1  10.0.10.1 (10.0.10.1)  0.006 ms  0.003 ms  0.002 ms   ← RT-01
 2  10.0.2.1 (10.0.2.1)    0.756 ms  0.689 ms  0.619 ms   ← RT-03
 3  10.1.0.1 (10.1.0.1)    1.716 ms  1.671 ms  1.747 ms   ← RT-04
```

3hop（SV-01→RT-01→RT-03→RT-04）で到達していることを確認。

## 6. 達成条件の確認

| 条件 | 状態 |
|------|------|
| traceroute 10.1.0.1 が3hop（RT-01→RT-03→RT-04） | 達成 |
| RT-01がRT-02からの10.1.0.0/24経路を受け取れる状態を維持 | 達成 |
| Interface Down, Static Route不使用 | 遵守 |
| ルーティングプロトコル変更なし（OSPF維持） | 遵守 |
| RT-02ログインなし | 遵守 |
