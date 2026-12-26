// ==UserScript==
// @name        Mainland China upstream
// @name:zh-CN  中国大陆运营商上游
// @description Upstream DNS for mainland China networks: your ISP's DNS plus AliDNS (DoH) and DNSPod (DoT).
// @description:zh-CN 中国大陆网络的上游 DNS：运营商 DNS + 阿里 DNS（DoH）+ DNSPod（DoT）。
// @version     1.1.3
// @icon        globe
// @group       upstream
// @scope       global
// @instances   single
// @kind        continuous
// @grant       write:config
// @region      cn
// @arg         isp:select:auto,telecom,unicom,mobile=auto Carrier: auto uses the DNS servers your ISP handed this router
// @arg         system_dns:system-dns= The DNS servers this router was handed, comma separated (filled in automatically; used by "auto")
// @label       isp Carrier | Which carrier DNS servers to use
// @label:zh-CN isp 运营商 | 使用哪家运营商的 DNS 服务器
// @label       isp.auto Automatic | The DNS servers your ISP handed this router
// @label:zh-CN isp.auto 自动 | 使用运营商下发给本路由器的 DNS
// @label       isp.telecom China Telecom | Uses the public DNS 114.114.114.114; China Telecom's own servers differ by province, choose "Automatic" for those
// @label:zh-CN isp.telecom 中国电信 | 使用公共 DNS 114.114.114.114；电信自己的 DNS 各省不同，要用请选“自动”
// @label       isp.unicom China Unicom
// @label:zh-CN isp.unicom 中国联通
// @label       isp.mobile China Mobile
// @label:zh-CN isp.mobile 中国移动
// @label       system_dns Router DNS servers | Filled in automatically and used by "Automatic"; comma separated
// @label:zh-CN system_dns 本机获得的 DNS | 自动填写，供“自动”使用，逗号分隔
// @config-write server
// ==/UserScript==

const PUBLIC_SERVERS = ["https://223.5.5.5/dns-query", "tls://1.12.12.12"];
const CARRIER_DNS = {
  // Public DNS: China Telecom has no address that works in every province.
  telecom: ["114.114.114.114"],
  unicom: ["123.125.81.6"],
  mobile: ["211.136.192.6"],
};

// A plain IPv4 or IPv6 address, nothing else: system_dns ends up in a config
// line, so options or extra words must never get through.
const IP_PATTERN = /^(\d{1,3}(\.\d{1,3}){3}|[0-9a-fA-F:]*:[0-9a-fA-F:.]*)$/;

function ispServers(ctx) {
  const isp = ctx.getArg("isp") || "auto";
  if (isp !== "auto") {
    const servers = CARRIER_DNS[isp];
    if (!servers) {
      throw new Error("unknown isp: " + isp);
    }
    return servers;
  }
  const raw = ctx.getArg("system_dns") || "";
  const servers = raw.split(/[\s,]+/).filter(function (address) { return address.length > 0; });
  return servers.map(function (address) {
    if (!IP_PATTERN.test(address)) {
      throw new Error("system_dns: not an IP address: " + address);
    }
    // An IPv6 server address is written in brackets, as the config
    // syntax requires.
    return address.indexOf(":") >= 0 ? "[" + address + "]" : address;
  });
}

function lines(ctx) {
  return ispServers(ctx).concat(PUBLIC_SERVERS);
}

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

function onApply(ctx) {
  for (const line of lines(ctx)) check(ctx.config.write("server", line + " -group default"));
}
