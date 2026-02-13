お世話になっております。チーム9rn5です。

この問題ではRT03のVRRP仮想IPアドレスの設定ミスが原因でトラブルが発生したと考えられます。

RT02のVRRP仮想IPアドレスは10.0.10.1に設定されていましたが、RT03のVRRP仮想IPアドレスは10.0.10.2（RT03自身の実IPアドレス）に誤って設定されていました。仮想IPアドレスが一致しないため、RT02とRT03は同じVRRPグループとして認識し合えず、それぞれが独立してMasterになっていました。

そのため、以下のようにRT03の設定を変更し、VRRPが正しく動くことを確認いたしました。
確認のほどよろしくお願いします。

## 手順

### 1. RT03のVRRP仮想IPアドレスの修正

RT03にて以下のコマンドを実行し、VRRP仮想IPアドレスを正しい値(10.0.10.1)に修正しました。

```
configure terminal
interface Vlan10
no vrrp 10 ipv4 10.0.10.2
vrrp 10 ipv4 10.0.10.1
end
write memory
```

### 2. 修正後の確認結果

RT02 (show vrrp brief):
```
Interface VRF        ID  Ver Pri Time  State  Last Transition     VR IP Addresses
Vl10      default    10  2   110 3570  Master 02:07:15 ago        10.0.10.1
```

RT03 (show vrrp brief):
```
Interface VRF        ID  Ver Pri Time  State  Last Transition     VR IP Addresses
Vl10      default    10  2   100 3600  Backup 00:00:02 ago        10.0.10.1
```

RT02がMaster、RT03がBackupとなり、VRRPが正常に確立されています。
