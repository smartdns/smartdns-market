// ==UserScript==
// @name        Console download acceleration
// @name:zh-CN  游戏主机下载加速
// @description Speeds up game and update downloads on Nintendo Switch, PlayStation and Xbox consoles only (not PC or mobile games). Resolves their download servers through domestic and regional DNS servers, measures every node returned and answers with the fastest. A daily scan picks, from a pool of public DNS servers, the ones that return the nearest nodes.
// @description:zh-CN 仅加速 Nintendo Switch、PlayStation、Xbox 游戏机的游戏与更新下载（不含 PC 和手机游戏）。通过国内和境外地区 DNS 解析这些下载服务器，对返回的所有节点测速并返回最快的。每天扫描一次公共 DNS 池，选出返回最近节点的上游。
// @version     1.0.1
// @icon        rocket
// @group       acceleration
// @scope       global
// @scenario    home
// @instances   single
// @kind        continuous
// @cron        17 4 * * *
// @grant       write:config dns.resolve net.latency
// @connect     119.29.29.29 223.5.5.5 114.114.114.114 180.76.76.76 8.210.22.68 119.28.28.28 210.0.255.250 168.126.63.1 210.220.163.82 164.124.101.2 8.8.8.8 1.1.1.1 9.9.9.9 208.67.222.222 185.222.222.222 94.140.14.140 arg:regional *:443
// @arg         switch:bool=true Nintendo Switch downloads
// @arg         playstation:bool=true PlayStation downloads
// @arg         xbox:bool=true Xbox downloads
// @arg         regional:string= Your own DNS server to add to the scanned pool (IP address, optional)
// @label       switch Nintendo Switch | Speed up Switch downloads
// @label:zh-CN switch Nintendo Switch | 加速 Switch 下载
// @label       playstation PlayStation | Speed up PlayStation downloads
// @label:zh-CN playstation PlayStation | 加速 PlayStation 下载
// @label       xbox Xbox | Speed up Xbox downloads
// @label:zh-CN xbox Xbox | 加速 Xbox 下载
// @label       regional Extra DNS server | Added to the scanned pool; IP address, optional
// @label:zh-CN regional 额外的 DNS 服务器 | 加入扫描池的 IP 地址，可不填
// @config-write server domain-rules
// ==/UserScript==

const GROUP = "script-console-cdn";
// Domestic DNS: always in the group, so downloads work even if every other server fails.
const DOMESTIC = ["119.29.29.29", "223.5.5.5"];
// Public DNS servers that answer from mainland China; the daily scan picks the useful ones.
const POOL = [
  "114.114.114.114", "180.76.76.76",
  "8.210.22.68", "119.28.28.28", "210.0.255.250",
  "168.126.63.1", "210.220.163.82", "164.124.101.2",
  "8.8.8.8", "1.1.1.1", "9.9.9.9", "208.67.222.222", "185.222.222.222", "94.140.14.140",
];
// At most this many servers besides the domestic ones, so a lookup does not fan out too far.
const MAX_PICKED = 4;
const PLATFORMS = {
  switch: { domains: ["d4c.nintendo.net"], probe: "atum.hac.lp1.d4c.nintendo.net" },
  playstation: { domains: ["dl.playstation.net"], probe: "gst.prod.dl.playstation.net" },
  xbox: { domains: ["xboxlive.com", "delivery.mp.microsoft.com"], probe: "xvcf1.xboxlive.com" },
};
// A plain IPv4 or IPv6 address: the value ends up in a config line.
const IP_PATTERN = /^(\d{1,3}(\.\d{1,3}){3}|[0-9a-fA-F:]*:[0-9a-fA-F:.]*)$/;

function check(result) {
  if (result.status === "error") throw new Error(result.error);
}

function enabledPlatforms(ctx) {
  return Object.keys(PLATFORMS).filter(function (name) { return ctx.getArg(name) !== false; });
}

function regionalServer(ctx) {
  const server = (ctx.getArg("regional") || "").trim();
  if (server && !IP_PATTERN.test(server)) throw new Error("not an IP address: " + server);
  return server;
}

// Latency in ms to the first node a server returns for the probe domain, or null.
// Servers often return the same node, so each node is measured once per scan.
async function nodeLatency(ctx, server, probe, measuredNodes) {
  try {
    const result = await ctx.dns.resolve(probe, "A", { server: server });
    const ip = result.rcode === 0 ? result.answers.find(function (a) { return IP_PATTERN.test(a); }) : null;
    if (!ip) return null;
    if (!(ip in measuredNodes)) {
      measuredNodes[ip] = ctx.net.latency(ip + ":443").then(
        function (r) { return r.ms == null ? null : r.ms; },
        function () { return null; });
    }
    return await measuredNodes[ip];
  } catch (e) {
    return null;
  }
}

// All servers and platforms are measured at once, so a scan takes a few seconds.
// Per platform, the servers whose node is close to the best one measured are kept.
async function pickServers(ctx, platforms, candidates) {
  const measuredNodes = {};
  const jobs = [];
  for (const name of platforms) {
    for (const server of candidates) {
      jobs.push(nodeLatency(ctx, server, PLATFORMS[name].probe, measuredNodes).then(function (ms) {
        return { platform: name, server: server, ms: ms };
      }));
    }
  }
  const results = (await Promise.all(jobs)).filter(function (r) { return r.ms != null; });
  const score = {};
  for (const name of platforms) {
    const measured = results.filter(function (r) { return r.platform === name; });
    if (measured.length === 0) continue;
    const best = Math.min.apply(null, measured.map(function (m) { return m.ms; }));
    for (const m of measured) {
      if (m.ms <= Math.max(best * 1.5, best + 10)) score[m.server] = (score[m.server] || 0) + 1000 - Math.min(m.ms, 999);
    }
    console.log(name + ": best " + best + " ms; " + measured.map(function (m) { return m.server + "=" + m.ms; }).join(" "));
  }
  return Object.keys(score)
    .filter(function (server) { return DOMESTIC.indexOf(server) < 0; })
    .sort(function (a, b) { return score[b] - score[a]; })
    .slice(0, MAX_PICKED);
}

async function onApply(ctx) {
  const platforms = enabledPlatforms(ctx);
  if (platforms.length === 0) return;
  const own = regionalServer(ctx);
  const candidates = DOMESTIC.concat(POOL, own && POOL.indexOf(own) < 0 && DOMESTIC.indexOf(own) < 0 ? [own] : []);
  const picked = await pickServers(ctx, platforms, candidates);
  for (const server of DOMESTIC.concat(picked)) {
    check(ctx.config.write("server", server + " -group " + GROUP + " -exclude-default-group"));
  }
  for (const name of platforms) {
    for (const domain of PLATFORMS[name].domains) {
      check(ctx.config.write("domain-rules",
        "/" + domain + "/ -nameserver " + GROUP + " -speed-check-mode ping,tcp:443,tcp:80 -response-mode first-ping"));
    }
  }
  console.log("upstreams: " + DOMESTIC.concat(picked).join(", "));
}
