RT-03(Cisco NX-OS)のOSPFプロセスにrfc1583compatibilityを設定しました。

## 原因
RT-03はABRとしてArea 0.0.0.57（Eth1/1、RT-02方面）とArea 0.0.0.0（Eth1/2、RT-04方面）を接続しています。
192.168.20.0/24はRT-01（Area 57内のASBR）とRT-04（Area 0内のASBR）の両方からType-5 External LSAとして広告されていました。
RFC 1583互換モードが無効（RFC 2328準拠）の場合、外部経路の選択時にASBRへの経路タイプ比較が行われますが、NX-OSの実装ではRT-01（Router-ID: 1.1.1.1）の経路がRT-04（Router-ID: 4.4.4.4）よりも優先されてしまい、192.168.20.0/24への通信がRT-01方面（10.0.23.2経由）に向かってルーティングループが発生していました。

## 修正内容
```
configure terminal
router ospf 1
  rfc1583compatibility
end
copy running-config startup-config
```

rfc1583compatibilityを有効にすることで、外部経路の選択がASBRへのコスト（RT-04: 40 < RT-01: 140）に基づいて行われるようになり、192.168.20.0/24への経路がRT-04（10.0.34.4経由）を通る正しい経路に修正されました。

## 検証結果
SV-01(192.168.10.100)からSV-02(192.168.20.200)へのping: 0% packet loss
