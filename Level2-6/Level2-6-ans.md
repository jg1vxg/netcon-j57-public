お世話になっております。○○です。

この問題ではIS-ISマルチエリア構成においてL2→L1の経路リーク(propagate)が設定されていないことが原因でトラブルが発生したと考えられました。

RT-01(L1-only, Area A)とRT-04(L1-only, Area B)にはそれぞれ`S* 0.0.0.0/0 -> Null0`のスタティックデフォルトルートが設定されており、IS-ISのATTビットによるデフォルトルート(df 0.0.0.0/0)よりもスタティックルート(AD=1)が優先されていました。そのため、L1-onlyルータからのトラフィックはNull0に吸い込まれ、他エリアへの到達性がありませんでした。

Static Routeの追加・削除は禁止されているため、L1-L2境界ルータ(RT-02, RT-03)でL2からL1への経路リーク(propagate level 2 into level 1)を設定し、具体的な/32経路をL1に注入することで、ロンゲストマッチにより0.0.0.0/0 -> Null0よりも優先させました。

そのため、以下のように設定を変更し、RT-01からRT-04(4.4.4.4)へのpingが正しく動くことを確認いたしました。
確認のほどよろしくお願いします。

## 手順

### 1. RT-02の設定変更（L1-L2境界ルータ、Area A側）

```
configure terminal
route-policy PASS-ALL
 pass
end-policy

router isis NETCON
 address-family ipv4 unicast
  propagate level 2 into level 1 route-policy PASS-ALL
 !
!
commit
end
```

### 2. RT-03の設定変更（L1-L2境界ルータ、Area B側）

```
configure terminal
route-policy PASS-ALL
 pass
end-policy

router isis NETCON
 address-family ipv4 unicast
  propagate level 2 into level 1 route-policy PASS-ALL
 !
!
commit
end
```

### 3. 確認

RT-01にて`ping 4.4.4.4 source 1.1.1.1`を実行し、100%成功を確認しました。

```
RP/0/RP0/CPU0:RT-01#ping 4.4.4.4 source 1.1.1.1
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 4.4.4.4 timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/2/4 ms
```

RT-01のルーティングテーブルにも、`i ia`(IS-IS interarea)としてArea Bの経路が正しく表示されています：
```
i ia 3.3.3.3/32 [115/20] via 10.1.1.1, GigabitEthernet0/0/0/0
i ia 4.4.4.4/32 [115/30] via 10.1.1.1, GigabitEthernet0/0/0/0
i ia 10.1.3.0/24 [115/30] via 10.1.1.1, GigabitEthernet0/0/0/0
```
