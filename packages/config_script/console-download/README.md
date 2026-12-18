# Console download acceleration / 游戏主机下载加速

Speeds up game and update downloads on **Nintendo Switch, PlayStation and Xbox consoles only**. PC launchers (Steam, Epic, Battle.net) and mobile games are not covered.

How it works:

- The download domains are resolved through a separate upstream group, used only for these domains. Tencent 119.29.29.29 and Ali 223.5.5.5 are always in it.
- Every day at 04:17 the script scans a built-in pool of 16 public DNS servers (domestic, Hong Kong, Korea and global ones; you can add one of your own): each server is asked for each platform's download domain and the node it returns is measured. Up to four servers that return nodes close to the best one are added to the group until the next scan.
- SmartDNS measures every node the servers return (ping, TCP 443/80) and answers with the fastest.

Measured on a mainland China line: Switch downloads 10–12 ms instead of about 225 ms, Xbox `xvcf1` 12 ms instead of about 300–440 ms; PlayStation already gets domestic nodes (about 7 ms). Results depend on your line.

The public DNS servers in the pool are run by third parties; the scan leaves out servers that stop answering or return distant nodes.

---

**仅加速 Nintendo Switch、PlayStation、Xbox 游戏机**的游戏与更新下载，不含 PC 平台（Steam、Epic、战网）和手机游戏。

原理：

- 下载域名通过单独的上游组解析，该组只用于这些域名；腾讯 119.29.29.29、阿里 223.5.5.5 始终在组内。
- 每天 04:17 扫描内置的 16 个公共 DNS（国内、香港、韩国和全球公共 DNS，可再加一个自己的）：逐个解析各平台的下载域名并测量返回的节点，选出最多 4 个返回节点接近最快值的上游加入该组，直到下次扫描。
- SmartDNS 对返回的所有节点测速（ping、TCP 443/80），返回最快的。

中国大陆线路实测：Switch 下载节点 10–12 ms（原约 225 ms），Xbox `xvcf1` 12 ms（原约 300–440 ms）；PlayStation 本来就分到国内节点（约 7 ms）。效果因线路而异。

池中的公共 DNS 由第三方运营；不再应答或返回远端节点的服务器会在扫描时被去掉。
