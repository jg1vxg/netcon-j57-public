# Level3-8 回答 (満点: 300点 / 100%)

## 原因
RT-02（IOS XR）はOSPF area 12とarea 234の2つのエリアに所属するABR（Area Border Router）であるが、area 0（バックボーンエリア）に接続されていなかった。

OSPFのマルチエリア設計では、全てのエリア間通信はarea 0を経由する必要がある。RT-02がarea 0に接続されていないため、area 12のルート（192.168.10.0/24）をarea 234へ、またarea 234のルート（192.168.20.0/24）をarea 12へSummary LSAとして広告できていなかった。

結果として、RT-01はSV-02側の192.168.20.0/24への経路を持たず、SV-01からSV-02へのpingが「Destination Net Unreachable」で失敗していた。

## 修正内容
RT-02にて、area 234を通じてRT-04（router-id: 234.234.234.234、area 0に接続済みのABR）への OSPF virtual-link を設定した。

```
configure terminal
router ospf 57
 area 234
  virtual-link 234.234.234.234
 !
commit
end
```

これにより、RT-02はarea 234を transit area として area 0 への仮想的な接続を確立し、真のABRとして機能するようになった。area 12とarea 234の間のエリア間ルーティングが有効になり、RT-01が192.168.20.0/24への経路を学習できるようになった。

## 検証結果
SV-01から SV-02 (192.168.20.200) へのpingが成功（5/5パケット到達、0% loss）。
