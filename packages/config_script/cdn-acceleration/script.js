// ==UserScript==
// @name        CDN acceleration
// @name:zh-CN  CDN 加速
// @description Speed mode measures console and Steam download servers and answers with the fastest. Cloudflare mode answers every Cloudflare site with the addresses of a public preferred-IP name for your carrier.
// @description:zh-CN 测速模式：对主机与 Steam 下载服务器测速，返回最快的地址。Cloudflare 优选模式：所有 Cloudflare 网站改用运营商对应的公开优选域名的地址。
// @version     1.0.0
// @icon        rocket
// @group       acceleration
// @scope       scoped
// @scenario    home
// @instances   multiple
// @kind        continuous
// @grant       write:config
// @arg         mode:select:speed,cloudflare=speed Speed: measure download servers. Cloudflare: use a preferred-IP name (third-party, check it works on your line)
// @arg         preferred:select:telecom,unicom,isp,visa,custom=telecom Preferred-IP name for Cloudflare mode: telecom cf.090227.xyz, unicom cf.877774.xyz, isp isp.qzz.io, visa www.visa.com
// @arg         custom:string= Your own preferred-IP name (used when "custom" is selected)
// @config-write domain-rules ip-rules
// ==/UserScript==

// Download servers of PlayStation, Nintendo, Xbox and Steam (suffix match).
const DOWNLOAD_DOMAINS = [
  "dl.playstation.net",
  "update.playstation.net",
  "d4c.nintendo.net",
  "cdn.nintendo.net",
  "assets1.xboxlive.com",
  "assets2.xboxlive.com",
  "dlassets.xboxlive.com",
  "xvcf1.xboxlive.com",
  "xvcf2.xboxlive.com",
  "d1.xboxlive.com",
  "d2.xboxlive.com",
  "steamcontent.com",
  "steampipe.akamaized.net",
];

// https://www.cloudflare.com/ips-v4 and https://www.cloudflare.com/ips-v6
const CLOUDFLARE_RANGES = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32"
];

const PREFERRED = {
  telecom: "cf.090227.xyz",
  unicom: "cf.877774.xyz",
  isp: "isp.qzz.io",
  visa: "www.visa.com",
};

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

function preferredName(ctx) {
  const choice = ctx.getArg("preferred") || "telecom";
  const name = choice === "custom" ? (ctx.getArg("custom") || "").trim() : PREFERRED[choice];
  if (!name || !/^[A-Za-z0-9.-]+$/.test(name)) throw new Error("invalid preferred-IP name: " + name);
  return name;
}

function onApply(ctx) {
  if ((ctx.getArg("mode") || "speed") === "cloudflare") {
    const name = preferredName(ctx);
    for (const range of CLOUDFLARE_RANGES) check(ctx.config.write("ip-rules", range + " -cname " + name));
    return;
  }
  for (const domain of DOWNLOAD_DOMAINS) {
    check(ctx.config.write("domain-rules", "/" + domain + "/ -speed-check-mode ping,tcp:443,tcp:80 -response-mode fastest-ip"));
  }
}
