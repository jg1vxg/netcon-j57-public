SV-01から以下のSNMPコマンドを実行し、RT-01のEthernet1をshutdownした。

```
snmpset -v2c -c janog57 192.168.1.1 1.3.6.1.2.1.2.2.1.7.1 i 2
```

## 解説

### 問題の原因
RT-02の設定変更後、SV-01からRT-04(Lo0:192.0.2.4)への経路がRT-01→RT-02経由になっているが、RT-02側で疎通不可の状態。

### 解決方法
RT-01のEthernet1(ifIndex=1, RT-02向け 10.1.2.1/24)をSNMPでadmin downすることで、バックアップ経路(RT-01→RT-03→RT-04)に切り替え。

### 手順
1. RT-01の`show running-config section snmp`でSNMP community確認
   - community: `janog57` (rw)
   - ACL: 192.168.1.0/24 許可
2. SV-01からRT-01のインターフェース一覧をSNMPで確認
   ```
   snmpwalk -v2c -c janog57 192.168.1.1 1.3.6.1.2.1.2.2.1.2
   ```
   - ifIndex 1 = Ethernet1
   - ifIndex 2 = Ethernet2
   - ifIndex 3 = Ethernet3
3. SV-01からSNMP setでEthernet1をshutdown
   ```
   snmpset -v2c -c janog57 192.168.1.1 1.3.6.1.2.1.2.2.1.7.1 i 2
   ```
   - OID: ifAdminStatus.1 = 1.3.6.1.2.1.2.2.1.7.1
   - 値: integer 2 (down)
4. 確認: SV-01からping 192.0.2.4 → 5/5パケット成功(0% loss)

### 結果
```
SV-01:~# ping -c 5 192.0.2.4
PING 192.0.2.4 (192.0.2.4) 56(84) bytes of data.
64 bytes from 192.0.2.4: icmp_seq=1 ttl=62 time=2.51 ms
64 bytes from 192.0.2.4: icmp_seq=2 ttl=62 time=1.75 ms
64 bytes from 192.0.2.4: icmp_seq=3 ttl=62 time=1.82 ms
64 bytes from 192.0.2.4: icmp_seq=4 ttl=62 time=1.69 ms
64 bytes from 192.0.2.4: icmp_seq=5 ttl=62 time=1.65 ms

--- 192.0.2.4 ping statistics ---
5 packets transmitted, 5 received, 0% packet loss, time 4007ms
```
