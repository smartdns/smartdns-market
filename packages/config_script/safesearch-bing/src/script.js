// ==UserScript==
// @name        Bing SafeSearch
// @name:zh-CN  Bing 安全搜索
// @description Forces Bing into strict SafeSearch by resolving www.bing.com to strict.bing.com.
// @description:zh-CN 把 www.bing.com 解析到 strict.bing.com，强制严格安全搜索。
// @version     3.0.0
// @icon        shield
// @surface     setup,home
// @group       parental
// @scope       scoped
// @scenario    home
// @instances   multiple
// @kind        continuous
// @grant       write:config
// @region      !cn
// @config-write domain-rules
// ==/UserScript==

const LINES = [
  "/www.bing.com/ -cname strict.bing.com"
];

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

function onApply(ctx) {
  for (const line of LINES) check(ctx.config.write("domain-rules", line));
}
