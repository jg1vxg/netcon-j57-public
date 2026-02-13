# JANOG57 NETCON Writeup

**チーム**: 9rn5
**最終スコア**: 8600/8600 (全問正解)

---

## 目次

- [ワイガヤ問題 (600/600)](#ワイガヤ問題)
- [Level1 (1500/1500)](#level1)
- [Level2 (2600/2600)](#level2)
- [Level3 (3900/3900)](#level3)

---

## ワイガヤ問題

### ワイガヤ1〜3 (各100点)

省略（初期段階で解決済み）

### ワイガヤ4 (100点) — iBGPフルメッシュ

**プラットフォーム**: FRR

**問題**: RT-01にiBGPの設定が不足しており、ネットワーク全体のルーティングが機能しない。

**解決策**: RT-01にiBGPフルメッシュ設定を投入。

```
router bgp 65100
 neighbor 2.2.2.2 remote-as 65100
 neighbor 2.2.2.2 update-source lo
 neighbor 2.2.2.2 next-hop-self
 neighbor 3.3.3.3 remote-as 65100
 neighbor 3.3.3.3 update-source lo
 neighbor 3.3.3.3 next-hop-self
 neighbor 4.4.4.4 remote-as 65100
 neighbor 4.4.4.4 update-source lo
 neighbor 4.4.4.4 next-hop-self
 address-family ipv4 unicast
  network 192.168.10.0/24
```

### ワイガヤ5 (200点) — BGPネクストホップ再帰解決の連鎖

**プラットフォーム**: FRR

**問題**: 各ルータがBGPでLoopbackアドレスを広報し、スタティックルートの再帰ネクストホップとして使う設計。RT-01に `1.1.1.1/32` のルートが不足しているため、連鎖的に全ルータのBGP広報が機能しない。

**解決策**: `ip route 1.1.1.1/32 Null0` を追加。これにより連鎖的に全ルータのLoopbackルートが解決。

---

## Level1

### L1-1 (100点) — ACLワイルドカードマスク誤り

**プラットフォーム**: Arista EOS

**原因**: ACLでサブネットマスク(255.255.255.0)をワイルドカードマスクの代わりに使用。
**修正**: `permit 192.168.10.0 255.255.255.0` → `permit 192.168.10.0/24` (CIDR表記)

### L1-2 (100点) — Null0ルートとACLの二重ブロック

**プラットフォーム**: Arista EOS

**原因**: (1) `ip route 192.168.20.200/32 Null0` によるブラックホール、(2) ACLによるホスト拒否。
**修正**: Null0ルートとACLの両方を削除。

### L1-3 (100点) — インターフェース説明文のアンダースコア

**プラットフォーム**: Cisco IOS XR

**原因**: インターフェース説明が `to ISP_A Primary Link`（アンダースコア）で、正しくは `to ISP-A Primary Link`（ハイフン）。
**修正**: 説明文を修正。

### L1-4 (100点) — BGPプレフィクスリスト入れ替わり

**プラットフォーム**: Juniper cRPD

**原因**: RT-01とRT-02のBGPエクスポートポリシーのprefix-listの中身が入れ替わっていた。
**修正**: RT-01の `AS65001-PREFIX` を `192.168.1.0/24` に、RT-02の `AS65002-PREFIX` を `192.168.3.0/24` に修正。

### L1-5 (100点) — MLAGドメインID不一致

**プラットフォーム**: Arista EOS

**原因**: RT2は `MLAG-DOMAIN`、RT3は `MLAG-CORE` と異なるドメインIDを使用。
**修正**: RT3のドメインIDを `MLAG-DOMAIN` に統一。

### L1-6 (100点) — MLAGドメインID + VARP仮想IP不一致

**プラットフォーム**: Arista EOS

**原因**: (1) RT3のMLAGドメインIDが不一致、(2) RT3のVARP仮想IPが `10.0.10.254` で正しくは `10.0.10.1`。
**修正**: ドメインIDを統一し、VARP IPを修正。

### L1-7 (100点) — OSPF MD5認証キーの末尾スペース

**プラットフォーム**: Arista EOS

**原因**: RT-02のMD5キーに末尾スペースが存在（`netcon ` vs `netcon`）。
**修正**: 末尾スペースを除去。

### L1-8 (100点) — デフォルトゲートウェイとサブネットマスク誤り

**プラットフォーム**: Arista EOS

**原因**: (1) SV-01のデフォルトゲートウェイがRT-02を指していた、(2) RT-02のEthernet1のサブネットが `/29`（正しくは `/28`）。
**修正**: ゲートウェイをRT-01に変更、サブネットを修正。

### L1-9 (100点) — VRRP仮想IP不一致

**プラットフォーム**: Arista EOS

**原因**: RT02のVRRP VIPが `10.0.10.1`、RT03のVIPが `10.0.10.2`（RT03の実IPと同一）。
**修正**: RT03のVIPを `10.0.10.1` に統一。

### L1-10 (100点) — BGPプレフィクス上限超過によるセッション停止

**プラットフォーム**: Juniper cRPD

**原因**: RT-01のRT-02向けBGPグループに `accepted-prefix-limit 15` と `teardown {idle-timeout forever}` が設定され、プレフィクス上限超過でセッションが永久Idle。
**修正**: `teardown` を `drop-excess` に変更し、BGPネイバーをクリア。

### L1-11 (100点) — BGP AS番号不一致とnext-hop-self不足

**プラットフォーム**: FRR

**原因**: RT-02のremote-asが `65001`（誤り、正しくは `65010`）。next-hop-selfも不足。
**修正**: remote-asを修正し、next-hop-selfを追加。

### L1-12 (100点) — VRF CUST_B未設定

**プラットフォーム**: Arista EOS

**原因**: RT-02にVRF `CUST_B` (RT 57:2) が未設定。
**修正**: VRF CUST_B設定（RD 2.2.2.2:2, RT 57:2）を追加。

### L1-13 (100点) — スタティックARP偽装によるルーティング迂回

**プラットフォーム**: Arista EOS

**原因**: RT-01のスタティックルートがネクストホップ `10.0.0.3`（RT-03）を指すが、RT-03にはNull0ルートが存在。スタティックルートの変更は禁止。
**修正**: RT-01にスタティックARPエントリを追加し、`10.0.0.3` をRT-02のMACアドレスにマッピング。

### L1-14 (100点) — DNSSEC faketimeオフセット

**プラットフォーム**: Linux (Unbound)

**原因**: `/etc/default/faketime` が `-7d` に設定され、RRSIG署名の検証が未来の inception time により失敗。
**修正**: `FAKETIME="+0d"` に変更し、unbound再起動。

### L1-15 (100点) — SNMPによるインターフェースシャットダウン

**プラットフォーム**: Arista EOS

**原因**: RT-02経由のルートがダウンしているが、CLI操作が禁止されている。
**修正**: `snmpset` コマンドでRT-01のEthernet1 (ifIndex=1) をshutdownし、バックアップパス（RT-03経由）に切り替え。

---

## Level2

### L2-1 (200点) — OSPF経路選択とACLバイパス

**プラットフォーム**: Arista EOS

**原因**: RT-03のACLがICMPをブロック。
**修正**: RT-02にスタティックルート(/25)を追加し、OSPFで再配布してRT-03を迂回。

### L2-2 (200点) — OSPFエリアID不一致とスタティックルート競合

**プラットフォーム**: Arista EOS

**原因**: (1) RT-03とRT-04のOSPFエリアIDが不一致（0.0.0.0 vs 0.0.0.20）、(2) RT-01のスタティックルート/27がOSPFの/28ルートに上書きされる。
**修正**: RT-03のエリアID修正、RT-01のスタティックルートを/28に分割。

### L2-3 (200点) — QoSポリシングexceed-action誤り

**プラットフォーム**: Cisco IOS

**原因**: police exceed-actionが `transmit` に設定（ドロップすべき）。
**修正**: exceed-actionを `drop` に変更。UDP帯域制限1Mbps達成。

### L2-4 (200点) — Nokia SR Linux IPv4 admin-state未有効化

**プラットフォーム**: Nokia SR Linux

**原因**: subinterface の ipv4 ブロックで `admin-state enable` が設定されていない。
**修正**: `set /interface ethernet-1/1 subinterface 0 ipv4 admin-state enable`。

### L2-5 (200点) — DHCPリレー設定不足

**プラットフォーム**: Arista EOS

**原因**: SV-03がDHCPアドレスを取得できない。DHCPリレーが未設定。
**修正**: RT-03のEthernet1に `ip helper-address 192.168.2.68` とcircuit-id "okonorniyaki" を追加。

### L2-6 (200点) — IS-IS L2→L1ルートリーキング不足

**プラットフォーム**: FRR

**原因**: L1-onlyルータ（RT-01, RT-04）がスタティックデフォルトルート（AD=1）により他エリアに到達不能。
**修正**: L2-L1境界ルータ（RT-02, RT-03）でL2→L1ルート伝搬を有効化。

### L2-7 (200点) — OSPF外部経路のメトリックタイプ (E1 vs E2)

**プラットフォーム**: Arista EOS / Juniper cRPD

**原因**: tracerouteが4ホップパス（RT-02経由）を使用。3ホップパス（RT-03経由）が望ましい。
**修正**: RT-03のBGP→OSPF再配布をType-1 metric 100に変更。RT-01のmax-metricを削除。

### L2-8 (200点) — BGP Origin属性不一致によるMED比較不能

**プラットフォーム**: Juniper cRPD

**原因**: RT-01のスタティックルート→BGP再配布でOriginが `?`（incomplete）となり、iBGPのOrigin `i` と異なるため、MED比較が行われず非対称ルーティング。
**修正**: RT-01のスタティックルートを削除し、iBGPで学習させる（Origin: i統一）。

### L2-9 (200点) — BGP ECMPメンテナンスモード

**プラットフォーム**: Juniper cRPD

**原因**: メンテナンスモード（serviceout）でRT-02がECMPから外れない。
**修正**: BGPメンテナンスプロファイルを作成（MED=4294967295）し、BGPグループにアタッチ。

### L2-10 (200点) — ACL・再配布・uRPF複合問題

**プラットフォーム**: Arista EOS

**原因**: 複数の問題 — ACLがICMPをブロック、再配布不足、uRPF失敗。
**修正**: RT-02にBGP↔OSPF再配布を追加、RT-03のOSPFコストを100に増加。

### L2-11 (200点) — OSPF RFC1583互換性

**プラットフォーム**: Cisco NX-OS

**原因**: Type-5 LSA選択がRFC 2328（デフォルト）の挙動により誤ったASBRを選択。
**修正**: RT-03で `rfc1583compatibility` を有効化。

### L2-12 (200点) — 802.1X/MAB認証

**プラットフォーム**: Linux (hostapd + FreeRADIUS)

**原因**: MABデーモンのRADIUSシークレットが誤り（`netconnetconnetcon` → `netcon123`）、Message-Authenticator属性が不足。
**修正**: シークレット修正とMessage-Authenticator追加。

### L2-13 (200点) — OSPFv2 vs OSPFv3プロトコル不一致

**プラットフォーム**: Cisco IOS / Arista EOS

**原因**: RT-01がOSPFv2を使用、RT-02/RT-03はOSPFv3のIPv4 address-familyを使用。
**修正**: RT-01のOSPFv2を削除し、OSPFv3にIPv4 address-familyを追加。

---

## Level3

### L3-1 (300点) — EVPN/VXLAN BGPセッション問題 (3重障害)

**プラットフォーム**: Arista EOS

**原因** (3つの問題):
1. Spine (RT-S-01): BGPのnetwork文が誤り (`10.1.255.11/32` → `10.1.254.11/32`)
2. Spine (RT-S-01): EVPNピアグループに `send-community extended` が不足
3. Leafs (RT-L-01, RT-L-02): EVPNピアグループに `ebgp-multihop` が不足

**修正**: 3つの問題をすべて修正し、EVPN BGPセッション確立。

### L3-2 (300点) — CDN (Varnish) キャッシュ設定

**プラットフォーム**: Linux (Varnish + DNS)

**解決策**:
1. DNS-01: `www.example.com` のAレコード追加 (203.0.113.1)
2. CDN-01: Varnish VCL設定（バックエンドキャッシュ、auth header、`/now`パスのキャッシュバイパス）
3. Client-01: DNSリゾルバをDNS-01に変更

**ポイント**: Set-Cookieヘッダの除去がキャッシュ有効化の鍵。

### L3-3 (300点) — IOS XR iBGP ECMPとOSPFメトリック

**プラットフォーム**: Cisco IOS XR / Juniper cRPD

**原因** (2つ):
1. RT-01に `maximum-paths ibgp 2` が不足
2. RT-02 (IOS XR) のlo0 OSPFメトリック=1、RT-03 (Juniper) のlo0メトリック=0で不一致

**修正**: `maximum-paths ibgp 2` 追加、RT-03のOSPFメトリックを1に設定。

### L3-4 (300点) — RPKI/ROV SLURMファイルASN誤りとキャッシュ再構築

**プラットフォーム**: Linux (rpki-client + stayrtr + FRR)

**原因** (2つ):
1. SLURMファイルのASN誤り: `6520` → `65200`
2. rpki-clientキャッシュ期限切れ（再構築に約10分）

**修正**: SLURM ASN修正後、`rpki-client -v` 実行、stayrtr再起動、約10分待機。

### L3-5 (300点) — EVPN アドレスファミリ活性化の入れ替わり

**プラットフォーム**: Arista EOS

**原因**: Spine-01のBGP address-family設定で、evpnとipv4のピアグループ活性化が逆になっていた。

**修正**:
- `address-family evpn`: LEAF-EVPN（ループバックピア）を活性化、LEAFを非活性化
- `address-family ipv4`: LEAF（リンクローカルピア）を活性化、LEAF-EVPNを非活性化

### L3-6 (300点) — DNS conntrackテーブル溢れとDoT

**プラットフォーム**: Linux (iptables + Unbound)

**原因**: conntrackテーブルが100エントリで満杯（200同時DNSクエリで溢れる）。

**修正**:
1. RT-01: iptablesルールでTCP/853 (DNS over TLS) を許可
2. DNS-01: Unboundの`forward-tls-upstream`を `203.0.113.53@853` に設定

### L3-7 (300点) — gNMI Nokia SR Linux YANGパス修正

**プラットフォーム**: Nokia SR Linux (gNMI/gnmic)

**原因**: gNMI設定ファイルのYANGパスに誤り。

**修正** (2ファイル):
1. `set-ospf-intLo-gnmic.yml`: `instance[name=main]` 追加、ワイルドカードを具体値に
2. `get-route-by-ospf-gnmic.yml`: `ipv4-unicast` 追加、`route-type` フィルタ追加

### L3-8 (300点) — OSPFマルチエリアとバーチャルリンク

**プラットフォーム**: Arista EOS

**原因**: RT-02（ABR）がarea 0に接続されておらず、エリア間ルーティングが機能しない。

**修正**: RT-02にarea 234を経由するRT-04へのOSPF virtual-linkを設定。

### L3-9 (300点) — EVPN/VXLAN マルチホーミングリンク復旧遅延

**プラットフォーム**: Arista EOS

**原因** (2つ):
1. LACPタイマー不一致: サーバ側 `rate fast` (1秒)、Leaf側 `normal` (30秒)
2. Port-Channelに `spanning-tree portfast` が不足

**修正**: 全Leafの関連インターフェースに `lacp timer fast` と `spanning-tree portfast` を追加。復旧時間を2-4秒に短縮。

### L3-10 (300点) — SRv6 (uSID) L3VPNマルチエリア

**プラットフォーム**: Cisco IOS XR

**原因** (2つ):
1. IS-ISエリアID不一致: RT-01が area 0000、RT-02/03が area 0001
2. SRv6 uSIDロケータプレフィクスブロックの不整合

**修正**: IS-ISエリアを `0001` に統一、uSIDロケータプレフィクスを `fcbb:bb00::/32` ブロックで整合。

### L3-11 (300点) — EVPN/VXLAN VARPとBGP RD問題

**プラットフォーム**: Arista EOS

**原因** (2つ):
1. RT-L-03: Vlan10のIPアドレスが `virtual` でない（VARPゲートウェイMACが不統一）
2. 全Leaf: BGP VRFセクションにRDが未設定（EVPN Type-5 IPプレフィクスルートが広報されない）

**修正**: RT-L-03のIPを `ip address virtual` に変更、全LeafのBGP VRFにユニークなRDを追加。

### L3-12 (300点) — BGP GREトンネル隠しネイバー「NTCN」

**プラットフォーム**: Cisco IOS (C8000V, IOS-XE 17.15)

**原因**: RT-01のBGP設定に2つの問題:
1. `neighbor 10.0.12.2 remote-as 65001` — remote-ASが誤り（正しくは65002）
2. GREトンネル経由のBGPネイバーが未設定

**解法のポイント**: EEMアプレットのヒント「Remote-AS is not 65002, Please Seek NTCN by EPC and Wait patiently.」を解読。

- **EPC** (Embedded Packet Capture) でGi3のトラフィックをキャプチャ
- GREトンネル（外部: 3.3.3.3 → 10.0.12.1）内に、**78.84.67.78** → 1.1.1.1 宛のBGP TCP SYNを発見
- **78.84.67.78** = ASCIIで **"NTCN"** (N=0x4E, T=0x54, C=0x43, N=0x4E)

**修正**:
```
ip route 3.3.3.3 255.255.255.255 10.0.12.2

interface Tunnel0
 ip unnumbered Loopback0
 tunnel source GigabitEthernet3
 tunnel destination 3.3.3.3

ip route 78.84.67.78 255.255.255.255 Tunnel0

router bgp 65001
 no neighbor 10.0.12.2 remote-as 65001
 neighbor 10.0.12.2 remote-as 65002
 neighbor 78.84.67.78 remote-as 65004
 neighbor 78.84.67.78 update-source Loopback0
 neighbor 78.84.67.78 ebgp-multihop 255
```

NTCNネイバー(AS65004)から `192.168.20.0/24` を受信し、SV-01→SV-02のping成功。

### L3-13 (300点) — OSPFマルチエリア + GREトンネル + OSPFv3

**プラットフォーム**: Cisco IOS

**原因**: RT-03のOSPF設定とGREトンネルモードに問題。

**修正**:
1. OSPFv3（IPv6）をGi3とLoopback0で有効化（RT-01到達性確保）
2. Tunnel0のモードを `tunnel mode ipv6` → `tunnel mode gre ipv6` に変更
3. OSPFマルチエリア設定（area 46, area 13, area 0）とvirtual-link
4. BGPにnetwork文追加

---

## 統計

| カテゴリ | 問題数 | 得点 | 配点 | 達成率 |
|----------|--------|------|------|--------|
| ワイガヤ | 5 | 600 | 600 | 100% |
| Level1 | 15 | 1500 | 1500 | 100% |
| Level2 | 13 | 2600 | 2600 | 100% |
| Level3 | 13 | 3900 | 3900 | 100% |
| **合計** | **46** | **8600** | **8600** | **100%** |

## 頻出パターン

- **BGP**: AS番号不一致、Origin属性、MED比較、ECMP、next-hop-self (12問)
- **OSPF**: エリアID不一致、メトリックタイプ(E1/E2)、RFC1583互換性、virtual-link (8問)
- **EVPN/VXLAN**: address-family活性化、send-community extended、ebgp-multihop、RD/RT設定 (4問)
- **MLAG/VRRP/VARP**: ドメインID不一致、仮想IP不一致 (3問)
- **ACL**: ワイルドカードマスク、ポリシー競合 (3問)
- **Linux**: DNSSEC/faketime、conntrack、Varnish、802.1X/MAB (4問)
- **GRE/トンネル**: EPC解析、隠しネイバー (2問)

## 使用プラットフォーム

- Arista EOS (cEOSLab): 最多
- Cisco IOS / IOS-XE: Level3-12, L3-13等
- Cisco IOS XR: L1-3, L3-3, L3-10
- Cisco NX-OS: L2-11
- Juniper cRPD: L1-4, L1-10, L2-8, L2-9
- Nokia SR Linux: L2-4, L3-7
- FRR: ワイガヤ4-5, L1-11, L2-6
- Linux (各種サービス): L1-14, L2-12, L3-2, L3-4, L3-6
