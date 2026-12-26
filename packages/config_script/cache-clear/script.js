// ==UserScript==
// @name        Clear the DNS cache
// @name:zh-CN  清理 DNS 缓存
// @description Clears cached DNS records when you turn it on or change its options, and once a day if you want. Clears everything, or only the domains, the resolver group or the last minutes you choose.
// @description:zh-CN 开启脚本或修改选项时清理一次 DNS 缓存，也可以每天定时清理。可以全部清理，也可以只清理指定的域名、解析组或最近几分钟内的缓存。
// @version     1.0.0
// @icon        tune
// @group       ops
// @scope       global
// @instances   single
// @kind        continuous
// @cron        0 * * * *
// @grant       cache.clear
// @arg         domains:string= Domains to clear, separated by commas or spaces; empty for all
// @arg         group:string= Resolver group to clear; empty for all
// @arg         minutes:number=0 Clear only records cached in the last minutes; 0 for any age
// @arg         daily:bool=false Also clear once a day
// @arg         hour:number=4 Hour of the daily clearing, 0 to 23
// @label       domains Domains | Separated by commas or spaces, subdomains included; empty clears all
// @label:zh-CN domains 域名 | 用逗号或空格分隔，包含子域名；留空表示全部
// @label       group Resolver group | For example default; empty clears all groups
// @label:zh-CN group 解析组 | 例如 default；留空表示全部
// @label       minutes Cached in the last minutes | For example 30; 0 clears records of any age
// @label:zh-CN minutes 最近几分钟内的缓存 | 例如 30，只清理最近 30 分钟内缓存的记录；0 表示不限时间
// @label       daily Clear every day | Also clears once a day at the hour below
// @label:zh-CN daily 每天清理 | 每天在下面的时间再清理一次
// @label       hour Hour | 0 to 23, the router's time
// @label:zh-CN hour 几点 | 0 到 23，按路由器的时间
// ==/UserScript==

function onApply(ctx) {
  if (!ctx.cache) throw new Error("This script needs a newer SmartDNS version.");
  const minutes = ctx.getArg("minutes") || 0;
  const hour = ctx.getArg("hour");
  if (!Number.isInteger(minutes) || minutes < 0) throw new Error("The minutes must be 0 or a whole number above it.");
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error("The hour must be a whole number from 0 to 23.");

  // The timer runs every hour; only the chosen one counts.
  if (ctx.trigger === "schedule" && !(ctx.getArg("daily") && new Date().getHours() === hour)) return;

  const filter = {};
  const group = (ctx.getArg("group") || "").trim();
  if (group) filter.group = group;
  if (minutes > 0) filter.withinMinutes = minutes;
  const domains = (ctx.getArg("domains") || "").split(/[\s,，;；]+/).filter(Boolean);
  let removed = 0;
  if (domains.length === 0) removed = ctx.cache.clear(filter);
  for (const domain of domains) removed += ctx.cache.clear({ ...filter, domain: domain.replace(/^\*?\.+/, "") });

  console.log(`Cleared ${removed} cached records.`);
  ctx.reportStatus(`${new Date().toTimeString().slice(0, 5)} ✓ ${removed}`);
}
