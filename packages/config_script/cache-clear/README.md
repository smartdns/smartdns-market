# Clear the DNS cache / 清理 DNS 缓存

Clears cached DNS records once when you turn it on or change its options, and once a day if you want. All conditions can be combined:

- **Domains**: `example.com` clears it and its subdomains. Empty clears every domain.
- **Resolver group**: for example `default`. Empty clears all groups.
- **Cached in the last minutes**: `30` clears only records cached in the last 30 minutes. `0` clears records of any age.

To clear again by hand, turn the script off and on. The card shows the time of the last clearing and how many records it removed. The first lookup of a cleared name takes a little longer, because it goes to the upstream servers again. Devices and browsers keep their own caches, which this script cannot clear.

---

开启脚本或修改选项时清理一次 DNS 缓存，也可以每天定时清理。条件可以组合使用：

- **域名**：填 `example.com` 会清理它和它的子域名；留空表示全部。
- **解析组**：例如 `default`；留空表示全部。
- **最近几分钟内的缓存**：填 `30` 只清理最近 30 分钟内缓存的记录；填 `0` 不限时间。

想再手动清理一次，把脚本关闭再开启即可。卡片上会显示上次清理的时间和条数。清理后第一次查询会稍慢，因为要重新向上游查询。设备和浏览器有自己的缓存，这个脚本清不到。
