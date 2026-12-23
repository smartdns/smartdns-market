# Domain exit / 域名走指定出口

Sends the domains you choose out through **your own** exit; everything else stays direct. Typical uses: library and paper databases through a school proxy, internal systems through a company proxy, live streaming through a second broadband line. No exit, server or domain list is included.

- Exit: a proxy server (SOCKS5, SOCKS5 over TLS, HTTP, HTTPS) or a network interface.
- Domains: existing domain groups and/or domains typed in. One instance per exit.
- Turning an exit on asks for your approval once, showing the proxy address or interface; changing the exit asks again, and the old one stays in use until the new one is approved. A rejected or expired request is asked again only when you save the settings or turn the instance on again.
- Every 5 minutes the script adds anything missing and checks that the proxy accepts connections. If the exit is down, traffic is **not** switched to direct.
- HTTP proxies carry TCP only: HTTP/3 is rejected so that browsers use TCP.

Limits: devices must resolve names through this device (apps with their own encrypted DNS, or connecting by IP, are not affected); traffic of this device itself is not forwarded; devices may keep old addresses for a while after turning it on; an interface exit forwards by IP address, so other sites sharing an address use it too.

---

让选中的域名从**自己的**出口出去，其余照常直连。常见用途：图书馆和论文库走学校代理，公司内部系统走公司代理，直播推流走第二条宽带。不附带任何出口、服务器或域名名单。

- 出口：代理服务器（SOCKS5、SOCKS5 over TLS、HTTP、HTTPS）或网卡。
- 域名：选已有域名组，或直接填写域名。每个出口一个实例。
- 开启时需要批准一次，批准内容写明代理地址或网卡；改出口要重新批准，新出口获批前旧的继续生效。请求被拒绝或过期后，只有保存设置或重新开启时才会再次申请。
- 每 5 分钟补写缺失的配置，并检查代理能否连接。出口断开时**不会**改走直连。
- HTTP 代理只能带 TCP：拒绝 HTTP/3，浏览器改用 TCP。

限制：设备必须用本机解析 DNS（应用自带加密 DNS 或直接连 IP 时不生效）；本机自己发出的流量不转发；刚开启时设备可能还缓存旧地址；网卡出口按 IP 转发，与其他网站共用地址时那些网站也走该网卡。
