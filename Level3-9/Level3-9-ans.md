# Level3-9: EVPN/VXLAN Multi-homing リンク復旧遅延 回答案

## 原因

2つの設定不足が組み合わさり、リンク復旧後の通信再開が20秒程度かかっていました。

### 問題1: LACP タイマーの不一致

サーバー（SV-01, SV-04）のbondインターフェースは`LACP rate: fast`（1秒間隔）に設定されていましたが、
Leafスイッチ側のLACPタイマーはデフォルトの`normal`（30秒間隔）でした。
リンク復旧時のLACP再ネゴシエーションに時間がかかります。

### 問題2: STP portfast 未設定

Port-Channel10（RT-L-01, RT-L-02）およびPort-Channel20（RT-L-03, RT-L-04）に
`spanning-tree portfast`が設定されていませんでした。
サーバー接続ポートにportfastがないと、rapid-PVSTであってもSTPの状態遷移
（discarding → learning → forwarding）に時間がかかり、リンク復旧後の
トラフィック転送再開が遅延します。

## 修正内容（設定追加のみ）

### RT-L-01:
```
configure terminal
interface Ethernet3
   lacp timer fast
!
interface Port-Channel10
   spanning-tree portfast
end
write memory
```

### RT-L-02:
```
configure terminal
interface Ethernet3
   lacp timer fast
!
interface Port-Channel10
   spanning-tree portfast
end
write memory
```

### RT-L-03:
```
configure terminal
interface Ethernet4
   lacp timer fast
!
interface Port-Channel20
   spanning-tree portfast
end
write memory
```

### RT-L-04:
```
configure terminal
interface Ethernet3
   lacp timer fast
!
interface Port-Channel20
   spanning-tree portfast
end
write memory
```

## 修正後の期待される動作

リンク復旧時のタイムライン:
1. 物理リンクアップ: 即座
2. LACP再ネゴシエーション（fast timer）: ~1-3秒
3. STPポート遷移（portfast）: 即座にforwarding
4. EVPN DF選出（hold-time 1）: ~1秒
5. 合計: ~2-4秒（5秒以内の要件を満たす）

## 変更内容まとめ

- 変更前: Leaf側LACPタイマー=normal(30秒), Port-Channelにportfastなし
- 変更後: LACP timer fast追加(1秒) + spanning-tree portfast追加(即時forwarding)
- 既存設定の変更・削除なし（追加のみ）
