# Level2-4: Nokia SR Linux BGP Session

## 問題文
2台のルータ (SR Linux) 間で BGP セッションを確立しようとしている。

- RT-01: AS 65001, IP 192.168.10.1/24
- RT-02: AS 65002, IP 192.168.10.2/24
- 両方とも network-instance default を使用

BGP セッションが確立しない。

## 達成条件
- RT-01 の `show network-instance default protocols bgp neighbor` にて AS65002 の state が established
- RT-02 の `show network-instance default protocols bgp neighbor` にて AS65001 の state が established

## 制約
- 特になし

## UUID
20bc7cb2-88b6-45e4-818d-e7b1b9f34f7d

## プラットフォーム
Nokia SR Linux
