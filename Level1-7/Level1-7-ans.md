## 原因
RT-02のGigabitEthernet2に設定されたOSPF MD5認証キーに末尾の余分なスペースが含まれていた。

- RT-01: `ip ospf message-digest-key 1 md5 netcon` (正しい)
- RT-02: `ip ospf message-digest-key 1 md5 netcon ` (末尾にスペースあり、不正)

これにより認証キーの不一致が発生し、OSPFネイバーが確立できなかった。
デバッグログでは `Mismatched Authentication key - ID 1` と表示されていた。

## 修正内容
RT-02のGigabitEthernet2のMD5認証キーから末尾のスペースを除去した。

```
RT-02# configure terminal
RT-02(config)# interface GigabitEthernet2
RT-02(config-if)# ip ospf message-digest-key 1 md5 netcon
RT-02(config-if)# end
```

## 確認結果
- OSPFネイバーがFULL stateで確立
- RT-01からRT-02のループバック(2.2.2.2)にping(source 1.1.1.1)が成功（100%）
