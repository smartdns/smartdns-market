# PC game and driver download acceleration / PC 游戏与显卡驱动下载加速

Speeds up **downloads only** from the Battle.net, Ubisoft Connect, Epic Games and EA app launchers and NVIDIA driver downloads. Steam and Riot are not covered (no faster nodes found), and in-game traffic is not affected.

The download domains are resolved through a separate upstream group (Tencent 119.29.29.29 and Ali 223.5.5.5 always; plus up to four servers chosen from a built-in pool of 16 public DNS servers by a daily scan at 04:17 that measures the nodes each server returns). SmartDNS measures every node returned and answers with the fastest.

Measured on a mainland China line: Battle.net, Ubisoft, Epic (Akamai), EA and NVIDIA nodes 10–14 ms instead of about 180–200 ms; Epic's main download host keeps its domestic node.

---

**只加速下载**：战网、育碧 Ubisoft Connect、Epic、EA app 客户端的游戏下载和 NVIDIA 显卡驱动下载。不含 Steam 和 Riot（没有找到更快的节点），也不影响游戏对战流量。

这些下载域名通过单独的上游组解析：腾讯 119.29.29.29、阿里 223.5.5.5 始终在组内，另外每天 04:17 从内置的 16 个公共 DNS 中扫描选出最多 4 个返回节点最近的上游。SmartDNS 对返回的所有节点测速，返回最快的。

中国大陆线路实测：战网、育碧、Epic（Akamai）、EA 和 NVIDIA 节点 10–14 ms（原约 180–200 ms）；Epic 主下载域名保持国内节点。
