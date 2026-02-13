# Level3-2 解答: CDN (Varnish) 構築

## 実施した設定

### 1. DNS-01: www.example.com の A レコード追加

`/etc/bind/example.com.zone` に以下を追記:

```
www     IN A 203.0.113.1
```

BIND を再起動: `rc-service named restart`

### 2. CDN-01: Varnish VCL 設定

`/etc/varnish/default.vcl` を以下のように構成:

```vcl
vcl 4.0;

backend default {
    .host = "192.0.2.100";
    .port = "80";
    .host_header = "origin.example.com";
}

sub vcl_recv {
    set req.http.X-Auth-String = "netcon";
    set req.http.Host = "origin.example.com";
}

sub vcl_backend_response {
    unset beresp.http.Set-Cookie;

    if (bereq.url ~ "^/now") {
        set beresp.uncacheable = true;
        set beresp.http.cache-control = "no-store";
    }
}

sub vcl_deliver {
    if (obj.uncacheable) {
        set resp.http.X-Cacheable = "NO";
    } else {
        set resp.http.X-Cacheable = "YES";
    }

    if (obj.hits > 0) {
        set resp.http.X-Cache = "HIT";
    } else {
        set resp.http.X-Cache = "MISS";
    }
}
```

Varnish を起動: `rc-service varnishd start`

### 3. Client-01: DNS 設定

`/etc/resolv.conf` を `nameserver 192.0.2.10` に変更し、DNS-01 を利用するように設定。

## 設定のポイント

- **バックエンドホスト**: CDN-01 の Docker 内部 DNS では `origin.example.com` を解決できないため、IP アドレス `192.0.2.100` を直接指定
- **X-Auth-String**: Origin が要求する認証ヘッダー `netcon` を `vcl_recv` で付与
- **Set-Cookie 除去**: Origin が返す不要な Set-Cookie を `vcl_backend_response` で除去し、Varnish のデフォルトキャッシュ動作を有効化
- **/now パス**: `beresp.uncacheable = true` と `cache-control: no-store` で常にキャッシュバイパス
- **X-Cache ヘッダー**: `obj.hits > 0` で HIT/MISS を判定

## 検証結果

```
# 1回目: 200 OK, X-Cache: MISS
curl -v http://www.example.com/

# 2回目: 200 OK, X-Cache: HIT (キャッシュヒット)
curl -v http://www.example.com/

# /now: 200 OK, X-Cache: MISS, cache-control: no-store
curl -v http://www.example.com/now
```
