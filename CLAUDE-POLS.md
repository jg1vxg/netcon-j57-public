# NETCON 問題解決ポリシー

## 進捗状況

### 総合スコア: 8600/8600 (リモート全完)
- ワイガヤ: 600/600 (5/5)
- Level1: 1500/1500 (15/15)
- Level2: 2600/2600 (13/13)
- Level3: 3900/3900 (13/13)
- 現地問題: 未解答 (0/400, 8問 x 50点) ※現地のみ

### ワイガヤ問題 (5/5 完了 - 600/600)
| 問題 | 原因カテゴリ | プラットフォーム |
|------|-------------|----------------|
| W-1 | - | - |
| W-2 | - | - |
| W-3 | - | - |
| W-4 | iBGPフルメッシュ未設定 (RT-01) | FRR |
| W-5 | RT-01にLoopback Null0ルート欠如 → BGP再帰解決の連鎖が不成立 | FRR |

### Level1 (15/15 完了 - 全満点)
| 問題 | 原因カテゴリ | プラットフォーム |
|------|-------------|----------------|
| L1-1 | ACLワイルドカードマスク誤り | Arista EOS |
| L1-2 | - | Arista EOS |
| L1-3 | - | Arista EOS |
| L1-4 | BGP export policy prefix-list入れ替わり | Juniper cRPD |
| L1-5 | MLAG domain-id不一致 | Arista EOS |
| L1-6 | MLAG domain-id不一致 + VARP仮想IPアドレス誤り | Arista EOS |
| L1-7 | OSPF MD5認証キー末尾スペース | Cisco IOS |
| L1-8 | デフォルトGW誤設定 + サブネットマスク誤り | Arista EOS + Linux |
| L1-9 | VRRP仮想IPアドレス不一致 | Arista EOS |
| L1-10 | BGP accepted-prefix-limit超過 + idle-timeout forever | Juniper cRPD |
| L1-11 | BGP ASN不一致 + local-as必要 | Arista EOS |
| L1-12 | RT-02にVRF CUST_B未設定 (rt-filter) | Cisco IOS XR |
| L1-13 | 戻りパスのNull0ルート → 静的ARP回避 | Arista EOS |
| L1-14 | unboundのfaketime -7d → DNSSEC署名検証失敗 | Linux (DNS) |
| L1-15 | SNMPでRT-01 Eth1をadmin down | Arista EOS |

### Level2 (13/13 完了 - 全満点)
| 問題 | 原因カテゴリ | プラットフォーム |
|------|-------------|----------------|
| L2-1 | ACL ICMP deny → OSPF再配送で経路回避 | Arista EOS |
| L2-2 | OSPFエリアID不一致 + /27 vs /28 longest match | Arista EOS |
| L2-3 | QoS exceed-action transmit→drop | Cisco IOS |
| L2-4 | SR Linux BGP: IPv4 admin-state enable欠如 | Nokia SR Linux |
| L2-5 | DHCP relay未設定 + Option82 circuit-id | Arista EOS |
| L2-6 | IS-IS L2→L1 route leaking | Cisco IOS XR |
| L2-7 | OSPF E1/E2メトリック + max-metric wait-for-bgp | FRR |
| L2-8 | BGP Origin code不一致(static route→?) がMED比較を阻害 | Arista EOS |
| L2-9 | BGP maintenance profile未設定 | Arista EOS |
| L2-10 | ACL + uRPF → BGP redistribution + OSPF cost調整 | Arista EOS |
| L2-11 | OSPF rfc1583compatibility (RFC2328 E5 LSA選択) | Cisco NX-OS |
| L2-12 | 802.1X/MAB: RADIUS共有秘密不一致 + Message-Authenticator属性欠如 | Linux |
| L2-13 | OSPFv2→OSPFv3移行 (IPv4もOSPFv3に統合) | Arista EOS |

### Level3 (13/13 完了 - 全満点)
| 問題 | 原因カテゴリ | プラットフォーム |
|------|-------------|----------------|
| L3-1 | EVPN/VXLAN: network typo + send-community extended + ebgp-multihop | Arista EOS |
| L3-2 | Varnish CDN + DNS: backend設定 + auth header + Set-Cookie除去 | Linux (Varnish/BIND) |
| L3-3 | iBGP ECMP: maximum-paths ibgp + OSPF loopback metric不一致 | IOS XR + Juniper |
| L3-4 | RPKI/ROV: SLURM ASN typo (6520→65200) + rpki-client再実行 | Juniper + Linux |
| L3-5 | EVPN/VXLAN: address-family activation入れ替わり (LEAF↔LEAF-EVPN) | Arista EOS |
| L3-6 | DNS負荷: conntrack_max=100 → DoT化でセッション削減 | Linux (Unbound/iptables) |
| L3-7 | Nokia SR Linux gnmic: YAMLパスエラー (instance欠如, ワイルドカード, 末尾/) | Nokia SR Linux (gnmic) |
| L3-8 | OSPF virtual-link: ABR (RT-02) がarea 0に未接続 | Cisco IOS XR |
| L3-9 | EVPN/VXLAN Multi-homing: LACP timer normal→fast + portfast未設定 | Arista EOS |
| L3-10 | SRv6 uSID L3VPN: IS-ISエリアID不一致 + uSIDロケータブロック不一致 | Cisco IOS XR |
| L3-11 | EVPN/VXLAN: Anycast GW virtual未指定 + BGP VRF RD未設定 | Arista EOS |
| L3-12 | GREトンネル+BGP: ASN誤り + EEM/EPCヒント「NTCN」=78.84.67.78 | Cisco IOS |
| L3-13 | RT-03のみ設定可: OSPFv3→GRE/IPv6トンネル→OSPF virtual-link + BGP | Cisco IOS |

### 現地問題 (8問 - 未解答, 各50点 = 400点)
| 問題 | テーマ | 必要な技術 |
|------|--------|-----------|
| 現地1 | 光ファイバ端面クリーニング | 端面検査器 + クリーナー |
| 現地2 | BiDi SFP波長マッチング | SFP波長ペアリング + スペアナ |
| 現地3 | Wiresharkパケットキャプチャ | c1200ポートミラー + Wireshark |
| 現地4 | 中古機器初期設定(GUI接続) | コンソール + マネジメントIF |
| 現地5 | FortiGate port1設定 + ping疎通 | FortiGate CLI |
| 現地6 | VLAN設定(FortiGate+Juniper) | マルチベンダーVLAN |
| 現地7 | 双方向ping疎通(FortiGate+Juniper) | L3トラブルシュート |
| 現地8 | ルータ2台OSPF(Cisco IOS) | 物理配線 + OSPF広報 |

## ファイル構成

```
netcon-j57-9rn5/           # プロジェクトルート
├── templates/             # Playwright JS テンプレート
│   ├── login-and-session.js   # セッション管理モジュール
│   ├── fetch-problem.js       # 問題ページ取得 (save-dir引数対応)
│   ├── start-challenge.js     # 環境作成 & SSH情報取得 (save-dir引数対応)
│   ├── submit-answer.js       # 回答送信
│   ├── give-up-problem.js     # 環境解放(棄権)
│   └── check-scores.js        # 全スコア確認 (Level1/2/3対応)
├── problems.md            # 問題UUID一覧
├── waigaya-X/             # ワイガヤ問題フォルダ
├── Level1-X/              # Level1問題フォルダ
├── Level2-X/              # Level2問題フォルダ
├── Level3-X/              # Level3問題フォルダ
├── genchi/genchiX/        # 現地問題フォルダ
│   ├── problem.md         # 問題文
│   ├── problem.png        # ページスクリーンショット
│   └── image_0.png        # 構成図画像
├── LevelX-Y/              # 問題ごとのフォルダ
│   ├── problem.md         # 問題文・トポロジ・達成条件
│   ├── problem.png        # 問題ページのスクリーンショット
│   ├── ssh-info.json      # SSH接続情報
│   ├── investigate.exp    # 調査用expectスクリプト
│   ├── fix.exp / configure.exp  # 設定投入用スクリプト
│   ├── verify.exp         # 疎通確認用スクリプト
│   ├── progress.md        # 進捗・試行錯誤の記録
│   └── LevelX-Y-ans.md   # 回答ファイル（提出内容）
```

## 問題解決フロー

### メインフロー（司令塔が実行）
1. `check-scores.js` で現在のスコアと残問題を確認
2. `problems.md` で問題UUIDを確認
3. `fetch-problem.js <UUID> <フォルダ>` で問題文・スクリーンショットを取得
4. `problem.png` を読んでトポロジ・制約を把握
5. **サブエージェントを起動** し、以下の情報を渡す:
   - UUID、フォルダパス
   - 問題文の要約（トポロジ、制約、達成条件）
   - プラットフォーム推定とヒント
   - expectスクリプトテンプレート
   - 全ステップ（環境作成→調査→修正→検証→回答送信→環境解放）
6. サブエージェント完了後、結果を確認
7. 次の問題へ進む

### サブエージェント起動のベストプラクティス
- `subagent_type: "general-purpose"`, `mode: "bypassPermissions"` を使用
- **全手順を1つのプロンプトに含める**（環境作成から環境解放まで）
- プラットフォーム別のコマンド例を含める
- よくある原因パターンのヒントを含める
- 10分以内の完了目標を明示する
- **問題画像からトポロジを正確にテキスト化してプロンプトに含める**
- 制約条件を明確に伝える（静的ルート禁止、操作不可ノードなど）

### サブエージェントが失敗した場合
- 10分超過 → progress.mdに記録してスキップ
- 使用量制限 → 背景タスク出力を確認し、司令塔が直接残作業を実施
- 環境が壊れた → give-up-problem.jsで解放し再作成

## スキップ対象（最終的に全問解決済み）
- Nokia SR Linux: L2-4, L3-7 ともに解決済み（自動化手法確立）
- 802.1X/MAB: L2-12 解決済み（RADIUS共有秘密+Message-Authenticator）

## Expect スクリプトの方針

### 基本ルール
- SSH操作は **各問題フォルダ内に `.exp` ファイルを作成** して実行する
- sleep は **1秒** で統一
- 接続情報（host, port, user, password）はスクリプト内にハードコードしてよい
- expect の timeout は **30秒** に設定（長時間コマンドは個別に延長）

### 長時間コマンドの対応
- rpki-clientなど10分以上かかるコマンドは `set timeout 900` に設定
- バックグラウンドで実行し、`run_in_background: true` で待機

### ジャンプホスト＋ノード選択メニューのパターン

ほぼ全ての問題で以下の構造:
```
SSH接続 → password認証 → ノード選択メニュー(Your select:) → ノード番号入力 → 操作
```

**典型的な investigate.exp の構造:**
```tcl
#!/usr/bin/expect -f
set timeout 30
log_user 1

spawn ssh -o StrictHostKeyChecking=no -p <PORT> <USER>@<HOST>
expect "password:"
send "<PASSWORD>\r"

# ノード選択メニュー
expect "Your select:"

# === ノード1 (例: RT-01) ===
send "1\r"
expect {
    ">" { }
    "#" { }
    "\\$" { }
}
sleep 1

# ... showコマンド群 ...
send "show running-config\r"
expect {
    ">" { }
    "#" { }
}
sleep 1

# ノードから抜ける → メニューに戻る
send "exit\r"
expect "Your select:"

# === 次のノード ===
send "2\r"
# ... 以下同様 ...

# 終了
send "0\r"
expect eof
```

### プラットフォーム判別
接続後のプロンプトで判別:
- `>` → Arista EOS or Juniper (enable → # → configure terminal)
- `#` → FRR vtysh or EOS enable mode or Cisco IOS XR or Cisco NX-OS
- `$` → Linux bash (FRR の場合は `vtysh` を実行)
- `user@hostname>` → Juniper (`set cli screen-length 0` でページング無効化)
- `RP/0/RP0/CPU0:hostname#` → Cisco IOS XR
- `hostname#` (Nexus系) → Cisco NX-OS (`terminal length 0`)
- `A:hostname#` → Nokia SR Linux (DSR応答 + basic cli-engine)

### Linux ノード (SV-XX, PC-XX, ROA-Cache-SV等)
- プロンプトが `$` や `#` (root)
- 使えるコマンド: `ip addr`, `ip route`, `ping`, `traceroute`, `arp -a`, `cat`
- DHCPクライアント: `udhcpc -i eth1` など
- SNMP: `snmpwalk`, `snmpget`, `snmpset`
- DNS: `dig`, `nslookup`
- Web: `curl`, `varnishd`, BIND設定
- RPKI: `rpki-client`, `stayrtr`, SLURM
- Init: Alpine Linux は OpenRC (`rc-service <name> restart`)

## プラットフォーム別の注意

### Arista EOS (cEOSLab) - 最も多い
- プロンプト: `>` → `enable` → `#`
- 設定: `configure terminal` → コマンド → `end` → `write memory`
- show系: `show running-config`, `show ip route`, `show ip interface brief`, `show ip bgp summary`
- ページング無効: `terminal length 0`（enable後）
- MLAG: `show mlag`, domain-id/local-interface/peer-address/peer-link
- VARP: `show ip virtual-router`, `ip virtual-router mac-address`, `ip virtual-router address`
- VRRP: `show vrrp brief`
- QoS: `show policy-map interface`, `policy-map` / `class-map`
- BGP maintenance: `maintenance` / `profile bgp` / `unit` / `serviceout` alias
- EVPN/VXLAN: `show bgp evpn summary`, `show vxlan vtep`, `show vxlan vni`, `show interfaces vxlan 1`
- OSPFv3: IPv4もaddress-familyとして統合可能 (`ospfv3 ipv4 area 0.0.0.0`)
- `service routing protocols model multi-agent` がEVPNに必要
- LACP timer: `lacp timer fast` でサーバー側と合わせる
- STP portfast: サーバー接続ポートに `spanning-tree portfast` を忘れずに

### FRRouting (FRR)
- プロンプト: `$` (bash) → `vtysh` → `#`
- 設定: `configure terminal` → コマンド → `end` → `write memory`
- show系: `show running-config`, `show ip route`, `show bgp summary`, `show ip ospf neighbor`
- OSPF: `redistribute bgp route-map`, `max-metric router-lsa`に注意
- iBGP: `next-hop-self`, `update-source lo` が必要

### Juniper (cRPD/Junos)
- プロンプト: `user@hostname>`
- 設定: `configure` → `set ...` / `delete ...` → `commit` → `exit`
- show系: `show route`, `show bgp summary`, `show configuration`, `show interfaces terse`
- ページング無効: `set cli screen-length 0`
- 経路広告確認: `show route advertising-protocol bgp <peer>`, `show route receive-protocol bgp <peer>`
- **cRPDライセンス問題**: `show system license` → none なら `request system license add /config/license/license.lic`
- prefix-limit: `accepted-prefix-limit` + `teardown idle-timeout forever` → `drop-excess` に変更
- RPKI: `show validation session`, `show route validation-state valid`
- OSPF loopback metric: デフォルト0（IOS XRのデフォルト1と異なる → ECMP不一致の原因）

### Cisco IOS XR
- プロンプト: `RP/0/RP0/CPU0:hostname#`
- 設定: `configure terminal` → コマンド → `commit` → `end`
- show系: `show running-config`, `show route`, `show bgp summary`, `show bgp vpnv4 unicast`
- VRF: `vrf`, `rd`, `address-family ipv4 unicast`, `import/export route-target`
- IS-IS: `router isis NETCON`, `propagate level 2 into level 1 route-policy`
- route-policy: `route-policy PASS-ALL` / `pass` / `end-policy`
- iBGP ECMP: `maximum-paths ibgp N` が必須（デフォルトは1）
- OSPF loopback metric: デフォルト1
- OSPF virtual-link: ABRがarea 0に接続されていない場合に必要
- SRv6 uSID: 同一ドメイン内ロケータは同じ32ビットブロックプレフィックスを共有する必要あり

### Cisco IOS
- プロンプト: `hostname>` → `enable` → `hostname#`
- 設定: `configure terminal` → コマンド → `end` → `write memory`
- QoS: `police` / `conform-action` / `exceed-action`
- GRE: `interface Tunnel0` / `tunnel source` / `tunnel destination` / `ip unnumbered`
- EEM/EPC: ヒントがASCIIエンコードされたIPアドレスの場合あり

### Cisco NX-OS (Nexus)
- プロンプト: `hostname#`（IOS XRとは異なりRP/0...なし）
- 設定: `configure terminal` → コマンド → `end` → `copy running-config startup-config`
- OSPF: `rfc1583compatibility` がRFC2328のE5 LSA選択に影響
- show系: `show ip route`, `show ip ospf neighbors`, `show ip ospf database`

### Nokia SR Linux
- プロンプト: `A:hostname#` → ncursesベース
- **自動化**: DSR応答 (`\x1b[6n` → `\x1b[24;80R`) + `environment cli-engine type basic`
- 代替: `bash` + `sr_cli` コマンド, または SVノードから `gnmic`
- 重要: `admin-state enable` がIPv4/IPv6サブインターフェースに必須
- gnmic: YAMLファイルの set-replace-path / get-path のパス構文に注意（instance階層、ワイルドカード禁止、末尾/不要）

## 問題パターン別攻略法

### ACL問題
- `show ip access-lists` で確認
- ワイルドカードマスク vs サブネットマスクの混同に注意
- Arista EOSは CIDR表記 (`/24`) を使用

### BGP問題
- `show bgp summary`, `show bgp neighbor` で状態確認
- ASN不一致: `remote-as` を確認
- prefix-list/route-map: `show route-map`, `show prefix-list`
- Origin code: static route → `?`, network文 → `i` (MED比較に影響)
- MED: `bgp always-compare-med` が必要な場合あり
- local-as: 相手ASが期待するAS番号と実際が違う場合に使用
- iBGP ECMP: `maximum-paths ibgp N` + IGP metricの一致が必要
- VRF RD: BGP VRFセクションに `rd` が未設定だとEVPN Type-5ルートが生成されない

### OSPF問題
- `show ip ospf neighbor`, `show ip ospf interface` で確認
- エリアID不一致
- hello/dead timer不一致
- 認証キー不一致（末尾スペースに注意!）
- E1 vs E2メトリックタイプ（E1が常に優先）
- max-metric router-lsa + wait-for-bgp → BGP未使用だと永久にmax-metric
- rfc1583compatibility: RFC1583(旧) vs RFC2328(新)のE5 LSA選択ロジック差異
- OSPFv2 vs OSPFv3: IPv6対応時にOSPFv3へ移行する場合、IPv4もOSPFv3のaddress-familyで統合する必要あり
- virtual-link: ABRがarea 0に接続されていない場合、transit areaを経由して仮想接続を確立

### IS-IS問題
- L1/L2レベル設定確認
- マルチエリアでは `propagate level 2 into level 1` が必要な場合あり
- static default route 0.0.0.0/0 → Null0 がATTビットのデフォルト経路を上書き
- SRv6 uSID: `is-type level-1` の場合、エリアIDが一致しないと隣接確立不可

### EVPN/VXLAN問題
- `show bgp evpn summary` でEVPNピアリング確認
- `show vxlan vtep`, `show vxlan vni` でVXLANトンネル確認
- よくある問題:
  - address-family evpn の neighbor activate 入れ替わり
  - `send-community extended` 未設定（Route Target伝搬に必要）
  - `ebgp-multihop` 未設定（loopback-to-loopback eBGP EVPN）
  - network文のtypo（loopback IPアドレス間違い）
  - VNI/VLAN マッピング不整合
  - `service routing protocols model multi-agent` 未設定
  - VXLAN source interface の誤り
  - BGP VRF RD未設定 → Type-5ルート未生成
  - Anycast GW: `ip address virtual` vs `ip address` の違い
  - Multi-homing: LACP timer fast + STP portfast が収束高速化に必要

### SRv6問題
- uSIDロケータプレフィックスのブロック（上位32ビット）が全ルータで統一される必要あり
- IS-ISアンダーレイの隣接確立が前提（エリアID一致必須）
- H.Encaps.Red が表示されない場合はSID情報のパス不整合

### GREトンネル + BGP問題
- EEMアプレットにヒントが隠されている場合あり
- ASCII文字→IPアドレス変換（例: "NTCN" = 78.84.67.78）
- EPCでGREカプセル化されたBGPパケットを発見
- `ip unnumbered`, `tunnel source/destination` の設定
- 複数プロトコル/トンネルの組み合わせ（OSPFv3 + GRE/IPv6 + OSPF virtual-link + BGP）

### conntrack/NAT問題
- `nf_conntrack_max` が小さいと同時セッションがドロップ
- UDP→DoT(TCP/853)化でTLS接続多重化 → conntrackエントリ削減
- iptables FORWARDチェーンにDoTポート許可が必要

### RPKI/ROV問題
- `show validation session` でRPKIセッション確認
- ROA Cache Server:
  - rpki-clientのキャッシュ失効 → 再実行（10分以上かかる）
  - stayrtrの再起動: `/usr/local/bin/restart_stayrtr`
  - SLURMファイルのASN typoに注意
- 時刻ずれ(faketime)がRPKI証明書検証に影響する場合あり

### CDN/Web問題 (Level3)
- Varnish VCL設定: backend, vcl_recv, vcl_backend_response, vcl_deliver
- DNS (BIND): ゾーンファイル編集 + `rc-service named restart`
- Set-Cookieヘッダ → Varnishデフォルトでキャッシュされない → `unset beresp.http.Set-Cookie`
- X-Cacheヘッダ: `obj.hits > 0` で HIT/MISS 判定
- resolv.conf: コンテナ環境では127.0.0.11がデフォルト → 問題のDNSサーバーに変更が必要な場合あり

### MLAG/VARP/VRRP問題
- domain-id が全ペアで一致していること
- VARP: virtual-router mac-address, virtual-router address が一致
- VRRP: virtual IP, group IDが一致

### DHCP問題
- ip helper-address 確認
- DHCPサーバー設定(kea)のOption 82, client classを確認
- circuit-id等のカスタム値に注意

### DNS/DNSSEC問題
- RRSIG有効期限、faketime設定確認
- unbound設定のdomain-insecure確認

### SNMP問題
- `snmpwalk -v2c -c <community> <host> 1.3.6.1.2.1.2.2.1.2` でIF一覧
- `snmpset -v2c -c <rw-community> <host> 1.3.6.1.2.1.2.2.1.7.<ifindex> i 2` でIF down

### 802.1X/MAB問題
- hostapd + FreeRADIUS の組み合わせ
- `require_message_authenticator = yes` → Access-Requestに `Message-Authenticator` 属性が必須
- RADIUS共有秘密(secret)の一致確認
- MACフォーマットに注意
- mabd.pyなどカスタムスクリプトの修正が必要な場合あり

## 回答テンプレート

### 自動採点問題
```
お世話になっております。

この問題では[原因の簡潔な説明]が原因でトラブルが発生していました。

## 原因
[詳細な原因分析]

## 手順

### 1. [ノード名]の設定修正
\`\`\`
[実行したコマンド]
\`\`\`

### 変更内容
- 変更前: [変更前の設定]
- 変更後: [変更後の設定]

### 2. 疎通確認
[確認結果]
```

### 手動採点問題（報告書形式）
```
お世話になっております。○○です。

## 報告書: [問題タイトル]

### 事象
[発生している事象の説明]

### 原因
[根本原因の分析]

### 対処内容
[実施した設定変更とその理由]

### 確認結果
[修正後の確認結果]
```

## セッション管理
- Playwrightセッション(cookie): `/tmp/netcon-session.json` に保存・自動再利用
- `templates/login-and-session.js` 経由
- 不要な再ログインを避けてサーバ負荷を軽減

## エージェント運用
- 問題ごとに1つのサブエージェント（Task）を起動し、完了後は破棄
- サブエージェントへのプロンプトには以下を含める:
  - UUID, 問題フォルダパス
  - 問題文の要約（トポロジ図をテキスト化、制約、達成条件）
  - `.exp` スクリプトを問題フォルダに作成する指示
  - プラットフォーム推定と対応コマンド例
  - よくある原因パターンのヒント
  - 全手順（環境作成→調査→修正→検証→回答送信→環境解放）
  - 10分以内の完了目標
- 10分超過の問題はスキップし、progress.mdに記録して次に進む
- サブエージェントが使用量制限に達した場合、背景タスク出力を確認し、司令塔が直接残作業を実施する
