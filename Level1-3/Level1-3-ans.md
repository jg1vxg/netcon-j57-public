RT01のインタフェース preconfigure GigabitEthernet0/0/0/0 の description が誤っていた。

## 原因
descriptionが `to ISP_A Primary Link`（アンダースコア）となっていたが、正しくは `to ISP-A Primary Link`（ハイフン）であるべきだった。

## 修正内容
以下のコマンドで description を修正した：

```
configure terminal
interface preconfigure GigabitEthernet0/0/0/0
description to ISP-A Primary Link
commit
end
```

## 修正後の確認
```
RP/0/RP0/CPU0:RT01#show running-config interface preconfigure GigabitEthernet0/0/0/0
interface preconfigure GigabitEthernet0/0/0/0
 description to ISP-A Primary Link
 ipv4 address 192.0.2.1 255.255.255.0
!
```
