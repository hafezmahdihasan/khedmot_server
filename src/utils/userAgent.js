import geoip from "geoip-lite";
import { UAParser } from "ua-parser-js";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

async function getFreeLocationInfo(lat, lon) {
  try {
    // Get detailed address (requires API, but free)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
      {
        headers: {
          "User-Agent": "MyApp/1.0",
        },
      },
    );
    const addressData = await response.json();

    const locationInfo = {
      coordinates: { lat, lon },
      address: addressData.display_name,
      details: addressData.address,
    };
    return locationInfo;
  } catch (error) {
    console.error("Error:", error);
  }
}

// Usage
getFreeLocationInfo(51.5074, -0.1278); // London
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

  const visitorId = req.cookies?.["_vid"] || req.headers["x-visitor-id"]; // Set from client cookie for returning visitor detection

  // ── UTM / Campaign Parameters ──
  const utmSource = req.query.utm_source;
  const utmMedium = req.query.utm_medium;
  const utmCampaign = req.query.utm_campaign;
  const utmTerm = req.query.utm_term;
  const utmContent = req.query.utm_content;

  // ── Referrer Analysis ──
  const referrerRaw = req.headers["referer"] || req.headers["referrer"];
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
  const connectionType = req.headers["x-connection-type"]; // Custom header
  const networkSpeed = req.headers["downlink"];
  const saveData = req.headers["save-data"] === "on";
  const acceptLanguages = req.headers["accept-language"];
  const primaryLang = acceptLanguages?.split(",")[0]?.split(";")[0]?.trim();

  // ── Page / App Context ──
  const pageTitle = req.headers["x-page-title"];
  const pageSection = req.headers["x-page-section"];
  const appVersion = req.headers["x-app-version"];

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
    query: Object.keys(req.query).length ? req.query : "None",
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
    isBot,

    // Geo
    country: geo.country,
    countryName: geo.country,
    region: geo.region,
    city: geo.city,
    timezone: geo.timezone,
    location: getFreeLocationInfo(lat, lon),

    isp: geo.org, // Requires geoip-lite db update or maxmind
    postal: geo.postal || geo.zip,
    // Device
    deviceType,
    deviceVendor: ua.device.vendor,
    deviceModel: ua.device.model,

    // Browser
    browser: ua.browser.name,
    browserVersion: ua.browser.version,
    browserMajor: ua.browser.major,
    renderingEngine: ua.engine.name,
    engineVersion: ua.engine.version,

    // OS
    os: ua.os.name,
    osVersion: ua.os.version,
    cpu: ua.cpu.architecture,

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
