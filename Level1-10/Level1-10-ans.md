# Level1-10 BGP Session Down - 回答

## 原因
RT-02(AS65002)からの受信プレフィックス数がRT-01に設定されたaccepted-prefix-limit(最大15)を超過した。
RT-01のext_RT-02グループでは、プレフィックス制限超過時のアクションが `teardown { idle-timeout forever; }` と設定されていたため、制限超過によりBGPセッションがCeaseメッセージで切断され、idle-timeout foreverにより自動復旧せずIdle状態のまま留まっていた。

ログにも以下のメッセージが記録されていた:
```
NOTIFICATION sent to 200.0.0.2: code 6 (Cease) subcode 1 (Maximum Number of Prefixes Reached), Reason: peer idled due to accepted prefix-limit violation
```

BGP neighborの状態:
- State: Idle, Flags: AcceptedPrefixLimitIdle
- Last Event: PrefixLimitExceeded

## 修正内容
RT-01のBGP設定で、ext_RT-02グループのプレフィックス制限超過時のアクションを `teardown { idle-timeout forever; }` から `drop-excess` に変更した。これにより、制限を超えたプレフィックスは破棄されるが、BGPセッション自体は維持される（RT-03向けの設定と同等の動作）。

### 実行したコマンド
```
configure
delete protocols bgp group ext_RT-02 neighbor 200.0.0.2 family inet unicast accepted-prefix-limit teardown
set protocols bgp group ext_RT-02 neighbor 200.0.0.2 family inet unicast accepted-prefix-limit drop-excess
commit
exit
clear bgp neighbor 200.0.0.2
```

### 設定変更差分
```
[edit protocols bgp group ext_RT-02 neighbor 200.0.0.2 family inet unicast accepted-prefix-limit]
-          teardown {
-              idle-timeout forever;
-          }
+          drop-excess;
```

## 修正後の確認
修正後、RT-02向けBGPセッションがEstablishedとなった:
```
200.0.0.2             65002          4          3       0       0           2 Establ
  inet.0: 15/15/15/0
```
