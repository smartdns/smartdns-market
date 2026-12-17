// ==UserScript==
// @name        YouTube Restricted Mode
// @name:zh-CN  YouTube 受限模式
// @description Forces moderate or strict YouTube Restricted Mode with CNAME rewrites for its web, mobile and API hosts.
// @description:zh-CN 通过 CNAME 改写，为 YouTube 网页、移动端与 API 强制开启中等或严格受限模式。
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
// @setting     mode:select:moderate,strict=moderate Restricted Mode level
// @config-write domain-rules
// ==/UserScript==

const HOSTS = [
  "www.youtube.com",
  "m.youtube.com",
  "youtubei.googleapis.com",
  "youtube.googleapis.com",
  "www.youtube-nocookie.com"
];

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

function onApply(ctx) {
  const mode = ctx.getSetting("mode") || "moderate";
  if (mode !== "moderate" && mode !== "strict") throw new Error("Unknown mode: " + mode);
  const target = mode === "strict" ? "restrict.youtube.com" : "restrictmoderate.youtube.com";
  for (const host of HOSTS) {
    check(ctx.config.write("domain-rules", "/" + host + "/ -cname " + target));
  }
}
