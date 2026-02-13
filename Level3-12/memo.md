# Level3-12 BGP問題 現状整理

## 確認済み事実（パケットキャプチャ・設定から）

### RT-01の元設定
- `router bgp 65001` / `neighbor 10.0.12.2 remote-as 65001` ← **誤り**（65002であるべき）
- EEMアプレット `BGP_DOWN_AS65002`: BGP Downイベントで「Remote-AS is not 65002, Please Seek NTCN by EPC and Wait patiently.」をログ出力
- Loopback0: 1.1.1.1
- GigabitEthernet3: 10.0.12.1/24（RT-02向け）
- GigabitEthernet2: 192.168.10.1/24（SV-01向け）
- `network 192.168.10.0` でBGPアドバタイズ
- スタティックルート: `ip route 2.2.2.2/32 via 10.0.12.2`（元から存在）

### EPC（Embedded Packet Capture）で確認したパケット
1. **RT-02 → RT-01 ループバック**: 2.2.2.2 → 1.1.1.1 TCP SYN, **TTL=255**
2. **RT-03 → RT-01**: 10.0.23.3 → 10.0.12.1 TCP SYN, TTL=254
3. **RT-02 → RT-01 ダイレクト**: 10.0.12.2 → 10.0.12.1 TCP SYN

### トポロジ（画像から確認）
- AS65001: RT-01 (Gi3=10.0.12.1, Gi2=192.168.10.1, Lo0=1.1.1.1)
- AS65002: RT-02 (Gi2=10.0.12.2, Gi3=10.0.23.2, Lo0=2.2.2.2)
- AS65003: RT-03 (Gi2=10.0.23.3, Gi3=10.0.34.3)
- AS65004: RT-04 (Gi0/0/0/0=10.0.34.4, Gi0/0/0/1=192.168.20.4)
- SV-01: 192.168.10.100, SV-02: 192.168.20.200

---

## 各アプローチの実験結果（事実）

### 1. ダイレクトピアリング (10.0.12.2 remote-as 65002)
- セッション確立後、**約5秒でRT-02からAdministrative Shutdown (Cease 6/2)** を受信
- 5分待っても同じ挙動が繰り返される
- hold time は3秒に交渉される（RT-02が3を提案）
- PfxRcd = 0（ルート受信なし）

### 2. ループバック + ebgp-multihop 2
- セッション確立後、**約6秒でhold time expired**
- RT-02がNotification (hold time expired) を送信 = RT-02が我々のkeepaliveを受信していない
- 推定: TTL=2で送信 → 1ホップ後TTL=1 → RT-02のGTSM(ttl-security)チェックで落とされる

### 3. ループバック + ebgp-multihop 255
- セッション確立後、**3-6秒でhold time expired**
- hold time=3, keepalive=1 に交渉される
- Outgoing TTL=255, Minimum incoming TTL=0
- MsgRcvd=10程度/30秒 → 複数回のセッション再確立を示唆
- PfxRcd = 0（常に）

### 4. ループバック + ttl-security hops 1（disable-connected-check なし）
- セッションが**Idle状態のまま**接続を試みない
- ttl-securityだけではeBGPマルチホップが有効にならない模様

### 5. ループバック + disable-connected-check + ttl-security hops 1
- セッション確立するが、**hold time expired** で落ちる（#3と同じ挙動）
- `External BGP neighbor NOT configured for connected checks (single-hop disable-connected-check)`

### 6. ループバック + ebgp-multihop 255 + timers 0 0
- **セッション安定！8分以上Established維持、Last reset never**
- hold time=0 に交渉 → keepalive送受信なし → hold timerが発火しない
- **しかし PfxRcd = 0** — RT-02は一切ルートを広告してこない
- MsgRcvd=7, MsgSent=5（8分間で）
- `show ip bgp neighbors 2.2.2.2 received-routes` → "Inbound soft reconfiguration not enabled"
- `show ip bgp neighbors 2.2.2.2 advertised-routes` → 192.168.10.0 を正常にアドバタイズ中
- route-map/filter/policyの設定は**なし**（RT-01側）

### 7. ダイレクトピアリング追加後（#6と併用）
- ダイレクトピアリング(10.0.12.2)は**Idle状態のまま**（"never"）
- ループバックセッションは引き続き安定（Established）
- PfxRcd = 0 のまま変化なし（5分経過後も）

### 8. RT-03とのピアリング（以前のテスト）
- 10.0.23.3 remote-as 65003, ebgp-multihop 3: **安定接続**
- 受信: 192.168.10.0/24 (AS path: 65003 65002 65001) → 自分のルートがループして戻ってきた
- 192.168.20.0/24は**受信されず** → RT-03がこのルートを持っていない

---

## 推測・仮説

### RT-02の設定に関する推測
1. **RT-02はRT-01向けにループバック+ダイレクトの2つのネイバーを持つ** — EPC確認済み
2. **RT-02はダイレクトピアリングをAdministrative Shutdownしている** — EEMまたはpolicy、もしくは手動shutdown
3. **RT-02は timers bgp 1 3 を使用** — 交渉結果から
4. **RT-02は ttl-security を使用** — TTL=255のTCP SYNから推定
5. **RT-02はルート(192.168.20.0/24)を持っていない可能性** — ループバック安定後もPfxRcd=0

### hold time expired の原因に関する推測
- RTT=1-1000ms → 最大RTTが1秒で、3秒hold timer内に3回keepaliveが失われうる
- ebgp-multihop 255 (TTL=255) でも失敗 → TTLの問題ではない可能性
- **仮説A**: RT-02側にTTL以外のパケットフィルタがあり、keepaliveを断続的にドロップ
- **仮説B**: TCP/BGPプロセスの処理遅延で1秒keepaliveが安定送信されない
- **仮説C**: 3秒hold timerは意図的に「不安定にする」設計 → timers 0 0で回避が正解

### PfxRcd = 0 の原因に関する推測
- **仮説1**: RT-02→RT-03→RT-04の経路で192.168.20.0/24がそもそも伝搬していない
- **仮説2**: RT-02がRT-01のループバックピアにルートを広告しないポリシーを持つ
- **仮説3**: RT-02はダイレクトピアにのみルートを広告する設定
- **仮説4**: まだ待ち時間が不足（"wait patiently"）→ 10分以上待つ必要がある？
- **仮説5**: 直接ピアリングが必要だが、hold time 0を組み合わせる必要がある

---

## 今後の検討方針

### 最優先
1. **ダイレクトピアリング + timers 0 0**: direct peer (10.0.12.2) にも timers 0 0 を設定
   - Administrative Shutdownの回避は不明だが、hold timer問題は回避できる
   - RT-02がダイレクトピアにのみルート広告するなら、これが正解の可能性

### 次善
2. **ループバック + 超長時間待機**: 安定セッション(timers 0 0)のまま10-15分待機
   - "wait patiently" の解釈として
   - RT-04からのルート伝搬に時間がかかる可能性

3. **環境リセット＋クリーンな直接ピアリング**: 新しい環境で最初から direct peer + timers 0 0
   - BGPダンプニングの影響を排除

4. **両方のピア + timers 0 0**: direct + loopback 両方に timers 0 0
   - ダイレクトでAdmin Shutdownされても、ループバックで安定接続維持

### 要検証
- `neighbor 10.0.12.2 timers 0 0` が Administrative Shutdown を防げるか
- RT-02のAdmin Shutdownはセッション確立後のhold timer内で発生しているのか、それともEEM等によるものか
- PfxRcd=0は下流のルーティング問題か、RT-02のポリシー問題か
