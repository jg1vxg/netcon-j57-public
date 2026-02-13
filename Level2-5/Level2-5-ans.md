RT-03に以下の設定を投入した。

1. グローバル設定でDHCPリレー情報オプションと常時オンを有効化:
```
ip dhcp relay information option
ip dhcp relay always-on
```

2. Ethernet1インターフェースにDHCPリレー（ヘルパーアドレス）とOption 82 Circuit-IDを設定:
```
interface Ethernet1
  ip helper-address 192.168.2.68
  ip dhcp relay information option circuit-id okonorniyaki
```

原因:
- RT-03にDHCPリレー（ip helper-address）が設定されていなかった
- SV02のDHCPサーバー(kea-dhcp4)はOption 82のCircuit-IDで192.168.3.0/24サブネットのクライアントを識別する設定になっており、Circuit-IDが「okonorniyaki」(0x6F6B6F6E6F726E6979616B69)と一致する必要があった
- RT-03のEthernet1にip helper-address 192.168.2.68を設定し、circuit-idをokonorniyakiに設定することで、SV03がSV02からDHCPでIPアドレス(192.168.3.100)を取得できるようになった
