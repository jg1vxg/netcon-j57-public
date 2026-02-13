# Level2-9 BGP ECMP Maintenance 解決報告書

## 問題概要
RT-02のserviceout/serviceinコマンド（Arista EOS maintenance mode）でRT-02をECMPから迂回させたいが、RT-04上で10.1.0.0/24のnext hopからRT-02が外れない。

## ネットワーク構成
- RT-01 (AS65001) -- RT-02 (AS65002) -- RT-04 (AS65004)
- RT-01 (AS65001) -- RT-03 (AS65003) -- RT-04 (AS65004)
- RT-01がLoopback1で10.1.0.0/24を広告、RT-04がLoopback1で10.2.0.0/24を広告
- 全ルータ間はeBGP（IPv6リンクローカルアドレス使用、unnumbered）
- RT-04上で`bgp bestpath as-path multipath-relax`と`maximum-paths 64`が設定済みで、異なるAS経路でもECMPが成立

## serviceout/serviceinの仕組み
serviceoutは以下のalias：
```
alias serviceout
   10 configure terminal
   20 maintenance
   30 unit System
   40 quiesce
   50 end
```
Arista EOSのmaintenance modeを利用し、unit Systemをquiesce状態にすることで、BGPネイバーに対してトラフィックの迂回を促す。

serviceinは以下のalias：
```
alias servicein
   10 configure terminal
   20 maintenance
   30 no unit System
   40 end
```

## 原因
RT-02のmaintenance mode設定において、**BGPメンテナンスプロファイルが未設定**であった。

具体的には：
1. `maintenance`セクションにBGPプロファイル（`profile bgp`）が定義されていなかった
2. BGPグループ`AllBgpNeighborVrf-default`にメンテナンスプロファイルが紐付けられていなかった

デフォルトのメンテナンスモードでは、BGP受信側のlocal-preference変更（`maintenance receiver route-map default local-preference 0`）のみが設定されていたが、**送信側（outbound）のルートマップが未設定**であった。

このため、serviceout実行時にRT-02がmaintenance modeに入っても、RT-02からRT-04への広告にMED値の変更やAS-PATH prependが行われず、RT-04上でのECMP判定に影響を与えなかった。

さらに、RT-04には`bgp always-compare-med`が設定されているため、MEDの比較は異なるAS間でも実施されるが、そもそもRT-02がMEDを変更していなかったため効果がなかった。

## 解決方法
RT-02に対して以下の設定を投入した。

### 1. メンテナンス用ルートマップの作成
```
route-map MAINT_OUT permit 10
   set metric 4294967295
```
MED（metric）を最大値(4294967295)に設定するルートマップを作成。

### 2. BGPメンテナンスプロファイルの作成
```
maintenance
   profile bgp MAINT_BGP
      initiator route-map MAINT_OUT inout
```
メンテナンス時にinbound/outbound両方にMED最大値を設定するBGPプロファイルを定義。

### 3. BGPグループへのプロファイル紐付け
```
group bgp AllBgpNeighborVrf-default
   maintenance profile bgp MAINT_BGP
```
RT-02のBGPグループ（全BGPネイバー）にメンテナンスBGPプロファイルを紐付け。

## 検証結果

### serviceout実行後（RT-04上）
```
show ip route 10.1.0.0/24
 B E      10.1.0.0/24 [200/0]
           via fe80::..., Ethernet2    ← RT-03のみ
```
- RT-02経由のパスはmetric 4294967295となり、ECMPから外れた
- RT-03（Ethernet2）経由のみがアクティブパスとして選択された

### servicein実行後（RT-04上）
```
show ip route 10.1.0.0/24
 B E      10.1.0.0/24 [200/0]
           via fe80::..., Ethernet1    ← RT-02
           via fe80::..., Ethernet2    ← RT-03
```
- RT-02のmetricが0に戻り、ECMPが復帰
- RT-02（Ethernet1）とRT-03（Ethernet2）の両方が再びECMPパスとして選択された

## 達成条件の確認
- serviceout後: RT-04の10.1.0.0/24がRT-03(Ethernet2)のみ → **達成**
- servicein後: ECMP復帰(RT-02+RT-03) → **達成**
- serviceout/servicinのalias内容変更なし → **遵守**
- ECMP操作はserviceout/serviceinのみ → **遵守**
