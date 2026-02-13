お世話になっております。

この問題では、AUTHノード上のMABデーモン(mabd.py)がRADIUSサーバーへ送信するAccess-Requestに2つの問題があり、MAB認証が失敗していました。

## 原因

RADIUSサーバー(radiusノード)のclients.confにおいて、AUTHクライアントに対して `require_message_authenticator = yes` が設定されていました（セキュリティ要件見直しによる変更）。

しかし、AUTHノード上のMABデーモン(`/usr/local/bin/mabd.py`)には以下の2つの問題がありました：

1. **RADIUS共有秘密の不一致**: `/config/mab.conf` に記載されたRADIUS共有秘密が `netconnetconnetcon` となっており、RADIUSサーバーのclients.confで設定されている正しい秘密 `netcon123` と一致していなかった
2. **Message-Authenticator属性の欠如**: mabd.pyがradclientコマンドで送信するRADIUS属性に `Message-Authenticator` が含まれていなかったため、`require_message_authenticator = yes` の設定により、RADIUSサーバーがMABのAccess-Requestパケットを無応答で破棄していた

802.1X認証(hostapd経由)は正常に動作していました。これはhostapd自体がEAPフレームワーク内でMessage-Authenticatorを自動的に含めており、またhostapd.confに正しいRADIUS共有秘密(`netcon123`)が設定されていたためです。

## 手順

### 1. RADIUS共有秘密の修正 (AUTHノード)

```
sed -i 's/secret=netconnetconnetcon/secret=netcon123/' /config/mab.conf
```

変更前:
```
[RADIUS]
server=192.168.20.10
port=1812
secret=netconnetconnetcon
```

変更後:
```
[RADIUS]
server=192.168.20.10
port=1812
secret=netcon123
```

### 2. Message-Authenticator属性の追加 (AUTHノード)

`/usr/local/bin/mabd.py` の `radclient_attempt` 関数内の属性リストに `Message-Authenticator = 0x00` を追加：

変更前:
```python
    attrs = "\n".join([
        f'User-Name = "{IOT_USER}"',
        'User-Password = "mab"',
        f'Calling-Station-Id = "{IOT_MAC.replace(":", "-")}"',
        f'NAS-IP-Address = {NAS_IP}',
        'Service-Type = Framed-User',
        ''
    ])
```

変更後:
```python
    attrs = "\n".join([
        f'User-Name = "{IOT_USER}"',
        'User-Password = "mab"',
        f'Calling-Station-Id = "{IOT_MAC.replace(":", "-")}"',
        f'NAS-IP-Address = {NAS_IP}',
        'Service-Type = Framed-User',
        f"Message-Authenticator = 0x00",
        ''
    ])
```

### 3. MABデーモンの再起動

```
pkill -f mabd.py
python3 /usr/local/bin/mabd.py &
```

### 確認結果

**PC (802.1X) - 維持確認:**
```
root@pc:/# ping -c 3 8.8.8.8
PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=64 time=0.154 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=64 time=0.093 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=64 time=0.079 ms
--- 8.8.8.8 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss
```

**IoT (MAB) - 復旧確認:**
```
root@iot:/# ping -c 3 8.8.8.8
PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=64 time=2028 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=64 time=1025 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=64 time=0.061 ms
--- 8.8.8.8 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss
```

**RADIUSログ - MAB Access-Accept確認:**
```
[mabd] radclient output: ... Message-Authenticator = 0x00 ... Received Access-Accept Id 214 ... Reply-Message = "MAB OK"
[mabd] MAB Access-Accept; allowing IOT MAC in bridge
```
