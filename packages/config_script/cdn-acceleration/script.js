// ==UserScript==
// @name        CDN acceleration
// @name:zh-CN  CDN 加速
// @description Speed mode measures console and Steam download servers and answers with the fastest. Cloudflare mode also tests the addresses of a public preferred-IP name for every Cloudflare site and answers with the fastest.
// @description:zh-CN 测速模式：对主机与 Steam 下载服务器测速，返回最快的地址。Cloudflare 优选模式：访问 Cloudflare 网站时，把原地址和公开优选域名的地址一起测速，返回最快的。
// @version     1.0.2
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
// @label       mode Mode | How faster addresses are chosen
// @label:zh-CN mode 模式 | 地址的选择方式
// @label       mode.speed Speed test | Measures console and Steam download servers and answers with the fastest
// @label:zh-CN mode.speed 测速 | 对主机与 Steam 下载服务器测速，返回最快的地址
// @label       mode.cloudflare Cloudflare preferred IP | Compares each site's own addresses with a third-party preferred-IP name and answers with the fastest
// @label:zh-CN mode.cloudflare Cloudflare 优选 | 原地址和第三方优选域名的地址一起测速，返回最快的
// @label       preferred Preferred-IP name | Used in Cloudflare mode; pick the one for your carrier
// @label:zh-CN preferred 优选域名 | 用于 Cloudflare 优选模式，按运营商选择
// @label       preferred.telecom China Telecom | cf.090227.xyz
// @label:zh-CN preferred.telecom 电信 | cf.090227.xyz
// @label       preferred.unicom China Unicom | cf.877774.xyz
// @label:zh-CN preferred.unicom 联通 | cf.877774.xyz
// @label       preferred.isp By carrier | isp.qzz.io
// @label:zh-CN preferred.isp 按运营商分线 | isp.qzz.io
// @label       preferred.visa Visa | www.visa.com
// @label:zh-CN preferred.visa Visa | www.visa.com
// @label       preferred.custom Custom | Use the name entered below
// @label:zh-CN preferred.custom 自定义 | 使用下面填写的域名
// @label       custom Custom name | Your own preferred-IP name, used when "Custom" is selected
// @label:zh-CN custom 自定义域名 | 自己的优选域名，选择“自定义”时使用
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

// The Cloudflare ranges that serve web sites (from https://www.cloudflare.com/ips).
// Left out on purpose, a site's preferred address does not answer for them:
// Tunnel (198.41.128.0/17, 2606:4700:a0::/44), WARP, NTP and mail
// (162.159.192.0/18, 2606:4700:d0::, 2606:4700:f0::/44), and name servers
// (173.245.48.0/20, 108.162.192.0/18).
const CLOUDFLARE_RANGES = [
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "162.159.128.0/18",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
  "2400:cb00::/32",
  "2606:4700::/42",
  "2606:4700:3000::/36",
  "2606:4700:4400::/40",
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
    for (const range of CLOUDFLARE_RANGES) check(ctx.config.write("ip-rules", range + " -cname " + name + " -cname-fastest"));
    return;
  }
  for (const domain of DOWNLOAD_DOMAINS) {
    check(ctx.config.write("domain-rules", "/" + domain + "/ -speed-check-mode ping,tcp:443,tcp:80 -response-mode fastest-ip"));
  }
}
