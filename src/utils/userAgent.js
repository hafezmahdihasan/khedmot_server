import geoip from "geoip-lite";
import { UAParser } from "ua-parser-js";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);
export const homePgae = (req, res) => {
  const startTime = process.hrtime.bigint(); // nanosecond precision

  // ── IP Resolution (supports proxies, Cloudflare, AWS, Nginx) ──
  const rawIp =
    req.headers["cf-connecting-ip"] || // Cloudflare
    req.headers["x-real-ip"] || // Nginx proxy
    req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
    req.socket.remoteAddress ||
    "";

  // Normalize IPv6-mapped IPv4 addresses (::ffff:192.168.x.x)
  const ip = rawIp.startsWith("::ffff:") ? rawIp.slice(7) : rawIp;

  // ── Geo Intelligence ──
  const geo = geoip.lookup(ip) || {};
  const [lat, lon] = geo.ll || [null, null];

  // ── User-Agent Parsing ──
  const parser = new UAParser(req.headers["user-agent"]);
  const ua = parser.getResult();

  const deviceType =
    ua.device.type ||
    (/Mobile|Android|iPhone/i.test(req.headers["user-agent"])
      ? "mobile"
      : /iPad|Tablet/i.test(req.headers["user-agent"])
        ? "tablet"
        : "desktop");

  // ── Bot / Crawler Detection ──
  const botPattern =
    /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|googlebot|bingbot|yandex|baidu|duckduck|semrush|ahrefs|mj12|dotbot/i;
  const isBot = botPattern.test(req.headers["user-agent"] || "");

  // ── Session / Visitor Fingerprint ──
  const sessionId =
    req.cookies?.["_sid"] || req.headers["x-session-id"] || uuidv4();

  const visitorId =
    req.cookies?.["_vid"] || req.headers["x-visitor-id"] || null; // Set from client cookie for returning visitor detection

  // ── UTM / Campaign Parameters ──
  const utmSource = req.query.utm_source || null;
  const utmMedium = req.query.utm_medium || null;
  const utmCampaign = req.query.utm_campaign || null;
  const utmTerm = req.query.utm_term || null;
  const utmContent = req.query.utm_content || null;

  // ── Referrer Analysis ──
  const referrerRaw = req.headers["referer"] || req.headers["referrer"] || null;
  let referrerDomain = null;
  let referrerPath = null;
  try {
    if (referrerRaw) {
      const refUrl = new URL(referrerRaw);
      referrerDomain = refUrl.hostname;
      referrerPath = refUrl.pathname;
    }
  } catch {
    return res
      .status(500)
      .json({ code: ip, success: NaN, museg: "'Assalamu Walaikom'" });
  }

  // Determine traffic source type
  const searchEngines = [
    "google",
    "bing",
    "yahoo",
    "duckduckgo",
    "baidu",
    "yandex",
  ];
  const socialNetworks = [
    "facebook",
    "twitter",
    "instagram",
    "linkedin",
    "tiktok",
    "youtube",
    "reddit",
    "pinterest",
  ];
  let trafficSource = "direct";
  if (utmSource) trafficSource = "campaign";
  else if (referrerDomain) {
    if (searchEngines.some((s) => referrerDomain.includes(s)))
      trafficSource = "organic_search";
    else if (socialNetworks.some((s) => referrerDomain.includes(s)))
      trafficSource = "social";
    else trafficSource = "referral";
  }

  // ── Network / Connection Hints ──
  const connectionType = req.headers["x-connection-type"] || null; // Custom header
  const networkSpeed = req.headers["downlink"] || null;
  const saveData = req.headers["save-data"] === "on";
  const acceptLanguages = req.headers["accept-language"] || null;
  const primaryLang =
    acceptLanguages?.split(",")[0]?.split(";")[0]?.trim() || null;

  // ── Page / App Context ──
  const pageTitle = req.headers["x-page-title"] || null;
  const pageSection = req.headers["x-page-section"] || null;
  const appVersion = req.headers["x-app-version"] || null;

  // ── Security / Protocol Signals ──
  const protocol =
    req.headers["x-forwarded-proto"] || (req.secure ? "https" : "http");
  const isHttps = protocol === "https";
  const host = req.hostname;
  const port = req.socket.localPort;
  const httpVer = req.httpVersion;

  // ── Timing (response time injection on finish) ──
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1_000_000;
    // Here you'd save to DB: { ...analyticsPayload, responseTimeMs: durationMs, statusCode: res.statusCode }
    // e.g. await AnalyticsEvent.create({ ... })
    console.log(
      `[ANALYTICS] ${req.method} ${req.originalUrl} → ${res.statusCode} in ${durationMs.toFixed(2)}ms`,
    );
  });

  // ── Attach to req for downstream controllers ──
  return res.status(500).json({
    vvipwhoareyou: ip,
    eventId: uuidv4(),
    sessionId,
    visitorId,

    // Request
    method: req.method,
    url: req.originalUrl,
    path: req.path,
    query: Object.keys(req.query).length ? req.query : null,
    host,
    port,
    protocol,
    isHttps,
    httpVersion: httpVer,

    // Timestamps
    timestamp: dayjs().utc().toISOString(),
    localTime: geo.timezone
      ? dayjs().tz(geo.timezone).format("YYYY-MM-DD HH:mm:ss")
      : null,
    dayOfWeek: dayjs().format("dddd"),
    hourOfDay: dayjs().hour(),

    // Network / IP
    ip,
    isBot,

    // Geo
    country: geo.country || null,
    countryName: geo.country || null,
    region: geo.region || null,
    city: geo.city || null,
    timezone: geo.timezone || null,
    latitude: lat,
    longitude: lon,
    isp: geo.org || null, // Requires geoip-lite db update or maxmind
    postal: geo.postal || geo.zip,
    // Device
    deviceType,
    deviceVendor: ua.device.vendor || null,
    deviceModel: ua.device.model || null,

    // Browser
    browser: ua.browser.name || null,
    browserVersion: ua.browser.version || null,
    browserMajor: ua.browser.major || null,
    renderingEngine: ua.engine.name || null,
    engineVersion: ua.engine.version || null,

    // OS
    os: ua.os.name || null,
    osVersion: ua.os.version || null,
    cpu: ua.cpu.architecture || null,

    // Traffic & Referrer
    referrer: referrerRaw,
    referrerDomain,
    referrerPath,
    trafficSource,

    // UTM / Campaign
    utm:
      utmSource || utmMedium || utmCampaign
        ? {
            source: utmSource,
            medium: utmMedium,
            campaign: utmCampaign,
            term: utmTerm,
            content: utmContent,
          }
        : null,

    // Language & Network
    language: primaryLang,
    languages: acceptLanguages,
    connectionType,
    networkSpeed,
    saveDataMode: saveData,

    // Page Context (set via custom request headers from frontend)
    pageTitle,
    pageSection,
    appVersion,

    // Server
    serverUptime: process.uptime(),
    nodeEnv: process.env.NODE_ENV || "development",
    memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
  });
};
