# Level2-4: Nokia SR Linux BGP Session 回答案

## 原因

RT-01とRT-02の両方で、`ethernet-1/1` サブインタフェース 0 のIPv4アドレスファミリに `admin-state enable` が設定されていなかった。

```
interface ethernet-1/1 {
    subinterface 0 {
        admin-state enable
        ipv4 {
            # admin-state enable が欠落！
            address 192.168.10.x/24 {
            }
        }
    }
}
```

これにより、サブインタフェースの状態が `down, reason no-ip-config` となり、IPv4の通信ができず、BGP TCPセッションが確立できなかった。

## 修正内容

### RT-01:
```
enter candidate
set /interface ethernet-1/1 subinterface 0 ipv4 admin-state enable
commit now
```

### RT-02:
```
enter candidate
set /interface ethernet-1/1 subinterface 0 ipv4 admin-state enable
commit now
```

## 修正後の確認

### RT-01 BGP neighbor:
```
| default | 192.168.10.2 | PG-IPv4 | S | 65002 | established | 0d:0h:0m:5s | ipv4-unicast | [0/0/0] |
Summary: 1 configured neighbors, 1 configured sessions are established
```

### RT-02 BGP neighbor:
```
| default | 192.168.10.1 | PG-IPv4 | S | 65001 | established | 0d:0h:0m:23s | ipv4-unicast | [0/0/0] |
Summary: 1 configured neighbors, 1 configured sessions are established
```

### インタフェース状態:
- RT-01: `ethernet-1/1.0 is up` (修正前: `down, reason no-ip-config`)
- RT-02: `ethernet-1/1.0 is up` (修正前: `down, reason no-ip-config`)

## 補足

Nokia SR Linuxでは、サブインタフェースの `ipv4` ブロック内に `admin-state enable` を明示的に設定しないと、IPv4アドレスが割り当てられていてもIPv4通信が有効にならない。これはIOS/EOSなどの他プラットフォームとの大きな違い。

## 技術メモ: SR Linux CLIの自動化

SR LinuxのSSH CLIはncursesベースのAdvanced CLI Engineを使用しており、expectスクリプトから出力をキャプチャするのが困難。接続時にDevice Status Report (DSR, `ESC[6n`) クエリに `ESC[24;80R` で応答し、`environment cli-engine type basic` に切り替えることで対処可能。
