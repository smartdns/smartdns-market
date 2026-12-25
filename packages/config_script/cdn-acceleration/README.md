# CDN acceleration

Two modes, applied to the device groups you choose:

- **Speed** (default): SmartDNS measures the addresses of PlayStation, Nintendo, Xbox and Steam download servers and answers with the fastest one.
- **Cloudflare**: every answer that falls in a Cloudflare web site range is replaced by the addresses of a public preferred-IP name for your carrier (telecom `cf.090227.xyz`, unicom `cf.877774.xyz`, `isp.qzz.io`, or `www.visa.com`), or a name you enter. These names are maintained by third parties; compare speeds on your line before keeping it on. Cloudflare Tunnel, WARP, NTP and mail keep their own addresses.

两种模式，作用于所选设备分组：

- **测速**（默认）：对 PlayStation、Nintendo、Xbox、Steam 下载服务器测速，返回最快的地址。
- **Cloudflare 优选**：落在 Cloudflare 网站地址段的结果改用运营商对应的公开优选域名的地址（电信 `cf.090227.xyz`、联通 `cf.877774.xyz`、`isp.qzz.io`、`www.visa.com`），或自己填写的域名。优选域名由第三方维护，开启前请在自己的线路上对比速度。Cloudflare Tunnel、WARP、对时和邮件服务保持原地址。
