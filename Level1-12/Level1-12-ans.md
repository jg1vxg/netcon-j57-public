RT-02にVRF CUST_Bの設定を追加しました。

## 原因
RT-02にはVRF CUST_A（RT 57:1）のみが設定されており、VRF CUST_B（RT 57:2）が設定されていませんでした。
BGPのRT-filter（ipv4 rt-filter）により、RT-02は自身が必要としないRoute Target（57:2）の経路をRR1に要求しないため、RR1はRT-01から学習した192.168.102.0/24（RT 57:2）をRT-02に広報していませんでした。

## 修正内容
RT-02に以下の設定を追加:

```
vrf CUST_B
 rd 2.2.2.2:2
 address-family ipv4 unicast
  import route-target
   57:2
  export route-target
   57:2

router bgp 57
 vrf CUST_B
  address-family ipv4 unicast
   redistribute connected
```

## 確認結果
RR1で `show bgp vpnv4 unicast neighbors 2.2.2.2 advertised-routes` を確認:
```
Route Distinguisher: 1.1.1.1:2
Route Distinguisher Version: 11
192.168.102.0/24   1.1.1.1         1.1.1.1         ?
```
192.168.102.0/24がRT-02に正常に広報されるようになりました。
