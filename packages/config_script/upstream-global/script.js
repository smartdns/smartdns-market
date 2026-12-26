// ==UserScript==
// @name        Overseas upstream
// @name:zh-CN  海外上游
// @description Public encrypted upstream DNS for networks outside mainland China.
// @description:zh-CN 适用于中国大陆以外网络的公共加密上游 DNS。
// @version     1.1.2
// @icon        globe
// @group       upstream
// @scope       global
// @instances   single
// @kind        continuous
// @grant       write:config
// @region      !cn
// @arg         provider:select:cloudflare,google,quad9=cloudflare Public DNS provider
// @label       provider DNS provider | Public encrypted DNS to use
// @label:zh-CN provider DNS 服务商 | 使用的公共加密 DNS
// @label       provider.cloudflare Cloudflare
// @label:zh-CN provider.cloudflare Cloudflare
// @label       provider.google Google
// @label:zh-CN provider.google Google
// @label       provider.quad9 Quad9 | Also blocks known malicious domains
// @label:zh-CN provider.quad9 Quad9 | 同时拦截已知恶意域名
// @config-write server
// ==/UserScript==

const PROVIDERS = {
  cloudflare: ["https://1.1.1.1/dns-query", "tls://1.0.0.1"],
  google: ["https://8.8.8.8/dns-query", "tls://8.8.4.4"],
  quad9: ["https://9.9.9.9/dns-query", "tls://149.112.112.112"],
};

function lines(ctx) {
  const provider = ctx.getArg("provider") || "cloudflare";
  const servers = PROVIDERS[provider];
  if (!servers) {
    throw new Error("unknown provider: " + provider);
  }
  return servers;
}

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

function onApply(ctx) {
  for (const line of lines(ctx)) check(ctx.config.write("server", line + " -group default"));
}
