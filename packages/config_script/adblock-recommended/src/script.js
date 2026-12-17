// ==UserScript==
// @name        Recommended Ad Blocking
// @name:zh-CN  推荐广告拦截
// @description Subscribes to anti-AD and EasyList China and blocks their domain sets.
// @description:zh-CN 订阅 anti-AD 与 EasyList China，以集合规则拦截广告域名。
// @version     2.0.1
// @icon        block
// @surface     setup,home
// @group       adblock
// @scope       scoped
// @scenario    home,office
// @instances   single
// @kind        continuous
// @grant       write:config
// @config-write domain-rules
// @connect     https://anti-ad.net/domains.txt
// @connect     https://easylist-downloads.adblockplus.org/easylistchina.txt
// ==/UserScript==

const LISTS = [
  { name: "recommended-anti-ad", url: "https://anti-ad.net/domains.txt" },
  { name: "recommended-easylist-china", url: "https://easylist-downloads.adblockplus.org/easylistchina.txt" },
];

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

async function onApply(ctx) {
  for (const list of LISTS) {
    await ctx.sets.create({ kind: "domain", name: list.name, url: list.url });
    check(ctx.config.write("domain-rules", "/@" + list.name + "/ -address #"));
  }
}
