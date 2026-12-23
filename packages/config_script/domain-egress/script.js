// ==UserScript==
// @name        Domain exit
// @name:zh-CN  域名走指定出口
// @name:de     Domains über eigenen Ausgang
// @description Sends the domains you choose out through your own exit (a proxy server or a network interface), for example a school library, a company network or a second broadband line. Everything else stays direct.
// @description:zh-CN 让选中的域名从自己的出口（代理服务器或网卡）出去，例如学校图书馆、公司内网或第二条宽带，其余照常直连。
// @description:de Leitet ausgewählte Domains über Ihren eigenen Ausgang (Proxyserver oder Netzwerkschnittstelle), zum Beispiel für eine Schulbibliothek, ein Firmennetz oder eine zweite Internetleitung. Alles andere bleibt direkt.
// @version     1.0.0
// @icon        swap
// @group       network
// @scope       global
// @scenario    home,office
// @instances   multiple
// @kind        continuous
// @cron        */5 * * * *
// @grant       forwarding.write net.lan
// @connect     arg:server
// @arg         exit:select:proxy,interface=proxy Exit through a proxy server or a network interface
// @arg         proxy_type:select:socks5,socks5s,http,https=socks5 Protocol of the proxy server
// @arg         server:string= Proxy address as host:port
// @arg         username:string= Proxy user name, optional
// @arg         password:secret= Proxy password, optional
// @arg         interface:string= Network interface name, for example eth1 or wg0
// @arg         sets:set:domain=[] Domain groups that use this exit
// @arg         domains:string= More domains, separated by commas
// @arg         policy_group:string= Device policy group, empty for all devices
// @label       exit Exit | Where the chosen domains leave
// @label:zh-CN exit 出口类型 | 选中的域名从哪里出去
// @label:de    exit Ausgang | Worüber die ausgewählten Domains gehen
// @label       exit.proxy Proxy | A proxy server you already have
// @label:zh-CN exit.proxy 代理 | 已有的代理服务器
// @label:de    exit.proxy Proxy | Ein vorhandener Proxyserver
// @label       exit.interface Network interface | A second broadband line or a VPN interface
// @label:zh-CN exit.interface 网卡 | 第二条宽带或 VPN 网卡
// @label:de    exit.interface Netzwerkschnittstelle | Zweite Internetleitung oder VPN-Schnittstelle
// @label       proxy_type Proxy type | Used with a proxy exit; HTTP proxies carry TCP only
// @label:zh-CN proxy_type 代理类型 | 出口为代理时填写；HTTP 代理只能带 TCP
// @label:de    proxy_type Proxytyp | Für den Proxy-Ausgang; HTTP-Proxys übertragen nur TCP
// @label       proxy_type.socks5 SOCKS5
// @label:zh-CN proxy_type.socks5 SOCKS5
// @label:de    proxy_type.socks5 SOCKS5
// @label       proxy_type.socks5s SOCKS5 over TLS
// @label:zh-CN proxy_type.socks5s SOCKS5（TLS 加密）
// @label:de    proxy_type.socks5s SOCKS5 über TLS
// @label       proxy_type.http HTTP
// @label:zh-CN proxy_type.http HTTP
// @label:de    proxy_type.http HTTP
// @label       proxy_type.https HTTPS
// @label:zh-CN proxy_type.https HTTPS
// @label:de    proxy_type.https HTTPS
// @label       server Proxy address | host:port, for example 192.168.1.20:1080
// @label:zh-CN server 代理地址 | 主机:端口，例如 192.168.1.20:1080
// @label:de    server Proxyadresse | Host:Port, zum Beispiel 192.168.1.20:1080
// @label       username User name | Leave empty if the proxy needs none
// @label:zh-CN username 用户名 | 代理不需要时留空
// @label:de    username Benutzername | Leer lassen, wenn der Proxy keinen verlangt
// @label       password Password | Stored encrypted on this device
// @label:zh-CN password 密码 | 在本设备上加密保存
// @label:de    password Passwort | Wird verschlüsselt auf diesem Gerät gespeichert
// @label       interface Interface name | Used with an interface exit, for example eth1 or wg0
// @label:zh-CN interface 网卡名 | 出口为网卡时填写，例如 eth1 或 wg0
// @label:de    interface Schnittstellenname | Für den Schnittstellen-Ausgang, zum Beispiel eth1 oder wg0
// @label       sets Domain groups | Existing domain groups that use this exit
// @label:zh-CN sets 域名组 | 走此出口的已有域名组
// @label:de    sets Domaingruppen | Vorhandene Domaingruppen, die diesen Ausgang nutzen
// @label       domains More domains | Optional, separated by commas; subdomains are included
// @label:zh-CN domains 其他域名 | 可不填，逗号分隔，包含子域名
// @label:de    domains Weitere Domains | Optional, durch Kommas getrennt; Subdomains eingeschlossen
// @label       policy_group Device policy group | Empty means all devices
// @label:zh-CN policy_group 策略组 | 留空表示所有设备
// @label:de    policy_group Geräte-Richtliniengruppe | Leer bedeutet alle Geräte
// @label       status.working Working
// @label:zh-CN status.working 正常
// @label:de    status.working In Betrieb
// @label       status.waiting Waiting for approval
// @label:zh-CN status.waiting 等待批准
// @label:de    status.waiting Wartet auf Genehmigung
// @label       status.not_approved Not approved
// @label:zh-CN status.not_approved 未批准
// @label:de    status.not_approved Nicht genehmigt
// @label       status.unavailable Exit unavailable
// @label:zh-CN status.unavailable 出口不可用
// @label:de    status.unavailable Ausgang nicht erreichbar
// ==/UserScript==

const LISTENER = "exit";
const OWN_SET = "egress-extra";

function text(ctx, name) {
  return String(ctx.getArg(name) || "").trim();
}

function readKv(ctx, key) {
  const value = ctx.kvGet(key);
  return value ? JSON.parse(value) : null;
}

function proxyAddress(ctx) {
  const server = text(ctx, "server");
  const match = /^(\[[0-9A-Fa-f:.]+\]|[A-Za-z0-9_.-]+):(\d{1,5})$/.exec(server);
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 65535) {
    throw new Error("proxy address must be host:port: " + server);
  }
  return { server: server, host: match[1].replace(/^\[|\]$/g, ""), port: Number(match[2]) };
}

// The forwarding listener of the chosen exit; address is null for an interface.
function listenerSpec(ctx, address) {
  if (!address) {
    const name = text(ctx, "interface");
    if (!/^[A-Za-z0-9_.-]{1,15}$/.test(name)) throw new Error("invalid interface name: " + name);
    return { type: "tproxy", tproxy: {}, egress: { type: "interface", interface: { name: name } } };
  }
  const type = ctx.getArg("proxy_type") || "socks5";
  const proxy = { type: type, server: address.server };
  if (text(ctx, "username")) {
    proxy.username = text(ctx, "username");
    proxy.password = ctx.getArg("password");
  }
  // HTTP proxies carry TCP only: rejecting HTTP/3 makes browsers use TCP.
  return {
    type: "tproxy",
    tproxy: { vaddr: true, reject_h3: type === "http" || type === "https" },
    egress: { type: "proxy", proxy: proxy },
  };
}

function extraDomains(ctx) {
  return text(ctx, "domains").split(/[,\s\uff0c]+/).filter(Boolean).map(function (entry) {
    const domain = entry.toLowerCase().replace(/^\*\./, "").replace(/\.$/, "");
    if (!/^([a-z0-9_-]{1,63}\.)*[a-z0-9_-]{1,63}$/.test(domain)) throw new Error("invalid domain: " + entry);
    return domain;
  });
}

// One route per domain group; routes of groups no longer chosen are removed.
async function writeRoutes(ctx) {
  const chosen = readKv(ctx, "routes");
  const keys = chosen.sets.map(function (name) { return "set." + name; });
  for (const route of await ctx.forwarding.routes.list()) {
    if (keys.indexOf(route.key) < 0) await ctx.forwarding.routes.remove(route.key);
  }
  for (const name of chosen.sets) {
    await ctx.forwarding.routes.write("set." + name, {
      listener: LISTENER,
      match: { type: "domain_set", domain_set: { name: name } },
      group: chosen.group,
    });
  }
}

async function exitListener(ctx) {
  return (await ctx.forwarding.listeners.list()).find(function (l) { return l.key === LISTENER; });
}

// Runs when turned on, when a setting changes and every 5 minutes.
async function onApply(ctx) {
  const address = (ctx.getArg("exit") || "proxy") === "proxy" ? proxyAddress(ctx) : null;
  const spec = listenerSpec(ctx, address);
  const sets = (ctx.getArg("sets") || []).slice();
  const domains = extraDomains(ctx);
  if (sets.length === 0 && domains.length === 0) throw new Error("choose a domain group or enter domains");
  if (domains.length > 0) {
    const own = await ctx.sets.create({ kind: "domain", name: OWN_SET });
    ctx.sets.setMembers(OWN_SET, domains);
    sets.push(own.name);
  }
  ctx.kvSet("routes", JSON.stringify({ sets: sets, group: text(ctx, "policy_group") }));

  let current;
  try {
    current = await exitListener(ctx);
  } catch (error) {
    // A preview lists the configuration changes only.
    if (String(error).indexOf("unavailable in previews") >= 0) return;
    throw error;
  }
  // asked: the last exit submitted for approval. A scheduled run never submits
  // it again, so a rejected or expired one is asked again only by the user.
  const sig = JSON.stringify(spec);
  let asked = readKv(ctx, "asked");
  const same = asked !== null && asked.sig === sig;
  const submit = ctx.trigger === "user" || !same;
  const reachable = !address || await ctx.probeReachable(address.host, address.port);
  if (submit && !reachable && !(same && !asked.rejected)) {
    throw new Error("cannot connect to the proxy " + address.server);
  }
  if (submit) {
    const result = await ctx.forwarding.listeners.write(LISTENER, spec);
    asked = result.state === "pending" ? { sig: sig, id: result.requestId } : { sig: sig, approved: true };
    ctx.kvSet("asked", JSON.stringify(asked));
    current = current || await exitListener(ctx);
  }

  // Also restores the routes if the approval callback was lost.
  if (current) await writeRoutes(ctx);
  let status = "working";
  if (asked.rejected) status = "not_approved";
  else if (!asked.approved) status = "waiting";
  else if (!reachable || !current || current.error || (current.status && current.status.error)) status = "unavailable";
  ctx.reportStatus(status);
  console.log("status: " + status);
}

async function onRequestDecision(ctx, event) {
  const asked = readKv(ctx, "asked");
  // A replaced proposal is cancelled with its own request id.
  if (!asked || asked.id !== event.requestId) return;
  ctx.kvSet("asked", JSON.stringify(event.approved ? { sig: asked.sig, approved: true } : { sig: asked.sig, rejected: true }));
  if (event.approved) await writeRoutes(ctx);
  ctx.reportStatus(event.approved ? "working" : "not_approved");
}
