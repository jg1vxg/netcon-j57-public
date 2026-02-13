# Level3-11: EVPN/VXLAN Anycast Gateway問題

## 問題文
4 Leaf + 2 Spine EVPN/VXLANファブリック。特定サーバー間で通信不安定。
Anycast GatewayのMAC設定が一部で意図しない値。

## トポロジ
4 Leaf + 2 Spine + SV-01〜04

## 達成条件
- SV-01からSV-02,04へのpingが他の通信なしで通ること
- 全サーバのGW宛先MACが同一であること

## 制約
- Static Route禁止

## 補足
- テスト前に全Leafで`clear mac address-table dynamic`を実行
