// ==UserScript==
// @name        Recommended Ad Blocking
// @name:zh-CN  推荐广告拦截
// @description Subscribes to anti-AD and blocks its domains.
// @description:zh-CN 订阅 anti-AD，以集合规则拦截广告域名。
// @version     2.0.2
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
// ==/UserScript==

// A plain domain list; filter lists such as EasyList are separate market packages.
const LIST = { name: "recommended-anti-ad", url: "https://anti-ad.net/domains.txt" };

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

async function onApply(ctx) {
  // The set gets a name of its own for this instance.
  const set = await ctx.sets.create({ kind: "domain", name: LIST.name, url: LIST.url });
  check(ctx.config.write("domain-rules", "/@" + set.name + "/ -address #"));
}
