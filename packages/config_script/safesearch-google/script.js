// ==UserScript==
// @name        Google SafeSearch
// @name:zh-CN  Google 安全搜索
// @description Forces Google Search into SafeSearch by resolving www.google.com to forcesafesearch.google.com.
// @description:zh-CN 把 www.google.com 解析到 forcesafesearch.google.com，强制开启安全搜索。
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
  "/www.google.com/ -cname forcesafesearch.google.com"
];

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

function onApply(ctx) {
  for (const line of LINES) check(ctx.config.write("domain-rules", line));
}
