【原因】
RT-01のBGP設定に2つの問題:
1. neighbor 10.0.12.2 remote-as 65001 → 正しくは65002
2. GREトンネル経由のBGPネイバー「NTCN」(78.84.67.78, AS65004)が未設定

【解決手順】
EEMヒント「Please Seek NTCN by EPC」に従い、EPCでGREトンネル内のBGPパケットを発見。
NTCN = 78.84.67.78 (ASCII: N=0x4E, T=0x54, C=0x43, N=0x4E)

設定変更:
- ip route 3.3.3.3 255.255.255.255 10.0.12.2
- interface Tunnel0: ip unnumbered Lo0, tunnel src Gi3, tunnel dst 3.3.3.3
- ip route 78.84.67.78 255.255.255.255 Tunnel0
- router bgp 65001: no neighbor 10.0.12.2 remote-as 65001, neighbor 10.0.12.2 remote-as 65002
- neighbor 78.84.67.78 remote-as 65004, update-source Lo0, ebgp-multihop 255

結果: 192.168.20.0/24をBGPで受信、SV-01→SV-02 ping成功
