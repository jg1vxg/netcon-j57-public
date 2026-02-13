## 原因
BGPのexport policyで参照しているprefix-listの内容が、RT-01とRT-02で入れ違いになっていた。

- RT-01（AS65001）のprefix-list `AS65001-PREFIX` に `192.168.3.0/24`（RT-02側のネットワーク）が設定されていた
- RT-02（AS65002）のprefix-list `AS65002-PREFIX` に `192.168.1.0/24`（RT-01側のネットワーク）が設定されていた

これにより、両ルーターとも自身に接続されているネットワークをBGPで広告できず、対向側のネットワークへの経路が学習されなかった。

## 修正内容

### RT-01
```
configure
delete policy-options prefix-list AS65001-PREFIX
set policy-options prefix-list AS65001-PREFIX 192.168.1.0/24
commit
```

### RT-02
```
configure
delete policy-options prefix-list AS65002-PREFIX
set policy-options prefix-list AS65002-PREFIX 192.168.3.0/24
commit
```

## 確認
修正後、RT-01は192.168.1.0/24をBGPで広告し、RT-02は192.168.3.0/24をBGPで広告するようになった。
PC01からPC02（192.168.3.1）へのpingが成功（5/5パケット、0%ロス）。
