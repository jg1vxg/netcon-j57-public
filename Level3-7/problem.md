# Level3-7: Nokia SR Linux gNMI (gnmic) 設定

## 問題文
RT-01とRT-02間でOSPF動作中。各ルーターのLoopback(lo0.0)をOSPFエリア0に参加させる。
Nokia SR Linux(v25.10.1)の操作にはCLIではなくgnmicを使用。前任者のgnmic設定ファイルにエラーあり。

## トポロジ
```
SV-01 ---- RT-01 (lo: 10.10.10.1/32) ---- RT-02 (lo: 10.10.10.2/32)
  |         192.168.1.0/24
  |
172.16.0.0/24 (Mgmt NW)
```

## 達成条件
- set-ospf-intLo-gnmic.ymlでOSPFにLoopback追加できる
- get-route-by-ospf-gnmic.ymlで対向のLoopback (10.10.10.2/32)のみ表示される

## 制約
- RT-01, RT-02にログイン禁止
- OSPF受信経路以外を表示させない

## 注意
- Nokia SR Linux問題だが、SV-01上のYAMLファイル編集のみで解決可能
- gnmicのgNMI set/get操作の知識が必要
