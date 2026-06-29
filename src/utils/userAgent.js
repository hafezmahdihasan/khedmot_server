import geoip from "geoip-lite";
import { UAParser } from "ua-parser-js";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

async function getLocationDetails(lat, lon) {
  if (!lat || !lon) return null;
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`,
      {
        headers: {
          "User-Agent": "MadrashaJobs/1.0 (contact@madrasajobs.bd)",
          "Accept-Language": "en",
        },
      },
    );
    if (!response.ok) return null;
    const data = await response.json();
    return {
      displayName: data.display_name || null,
      address: data.address || null,
      boundingBox: data.boundingbox || null,
    };
  } catch (error) {
    console.error("Location lookup failed:", error.message);
    return null;
  }
}

export const homePgae = async (req, res) => {
  const startTime = process.hrtime.bigint();

  // IP Resolution
  const rawIp =
    req.headers["cf-connecting-ip"] ||
    req.headers["x-real-ip"] ||
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "";

  const ip = rawIp.startsWith("::ffff:") ? rawIp.slice(7) : rawIp;

  // Geo Intelligence
  const geo = geoip.lookup(ip) || {};
  const [lat, lon] = geo.ll || [null, null];

  // Get detailed location from OpenStreetMap
  const detailedLocation = await getLocationDetails(lat, lon);

  // User-Agent Parsing
  const parser = new UAParser(req.headers["user-agent"]);
  const ua = parser.getResult();

  const deviceType =
    ua.device.type ||
    (/Mobile|Android|iPhone/i.test(req.headers["user-agent"])
      ? "mobile"
      : /iPad|Tablet/i.test(req.headers["user-agent"])
        ? "tablet"
        : "desktop");

  // Bot Detection
  const botPattern =
    /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|googlebot|bingbot|yandex|baidu|duckduck|semrush|ahrefs|mj12|dotbot/i;
  const isBot = botPattern.test(req.headers["user-agent"] || "");

  // Session / Visitor
  const sessionId =
    req.cookies?._sid || req.headers["x-session-id"] || uuidv4();
  const visitorId = req.cookies?._vid || req.headers["x-visitor-id"] || null;

  // UTM Parameters
  const utmSource = req.query.utm_source || null;
  const utmMedium = req.query.utm_medium || null;
  const utmCampaign = req.query.utm_campaign || null;
  const utmTerm = req.query.utm_term || null;
  const utmContent = req.query.utm_content || null;

  // Referrer Analysis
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

  // Traffic Source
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

  // Network / Connection
  const acceptLanguages = req.headers["accept-language"] || null;
  const primaryLang =
    acceptLanguages?.split(",")[0]?.split(";")[0]?.trim() || null;

  // Protocol
  const protocol =
    req.headers["x-forwarded-proto"] || (req.secure ? "https" : "http");

  // Response time
  const durationMs = Number(process.hrtime.bigint() - startTime) / 1_000_000;

  res.status(200).json({
    success: true,
    message: "Visitor tracked successfully",
    data: {
      eventId: uuidv4(),
      sessionId,
      visitorId,

      // Request
      method: req.method,
      url: req.originalUrl,
      path: req.path,
      query: Object.keys(req.query).length ? req.query : null,
      host: req.hostname,
      port: req.socket.localPort,
      protocol,
      isHttps: protocol === "https",
      httpVersion: req.httpVersion,

      // Timestamps
      timestamp: dayjs().utc().toISOString(),
      localTime: geo.timezone
        ? dayjs().tz(geo.timezone).format("YYYY-MM-DD HH:mm:ss")
        : null,
      dayOfWeek: dayjs().format("dddd"),
      hourOfDay: dayjs().hour(),

      // IP & Bot
      ip,
      isBot,

      // Geo (basic from geoip-lite)
      country: geo.country || null,
      region: geo.region || null,
      city: geo.city || null,
      timezone: geo.timezone || null,
      coordinates: lat && lon ? { lat, lon } : null,
      isp: geo.org || null,
      postal: geo.postal || null,

      // Geo (detailed from OpenStreetMap)
      detailedLocation,

      // Device
      deviceType,
      deviceVendor: ua.device.vendor || null,
      deviceModel: ua.device.model || null,

      // Browser
      browser: ua.browser.name || null,
      browserVersion: ua.browser.version || null,
      renderingEngine: ua.engine.name || null,

      // OS
      os: ua.os.name || null,
      osVersion: ua.os.version || null,
      cpu: ua.cpu.architecture || null,

      // Traffic & Referrer
      referrer: referrerRaw,
      referrerDomain,
      referrerPath,
      trafficSource,

      // UTM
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
      connectionType: req.headers["x-connection-type"] || null,
      networkSpeed: req.headers["downlink"] || null,
      saveDataMode: req.headers["save-data"] === "on",

      // Page Context
      pageTitle: req.headers["x-page-title"] || null,
      pageSection: req.headers["x-page-section"] || null,
      appVersion: req.headers["x-app-version"] || null,

      // Server
      responseTimeMs: Math.round(durationMs * 100) / 100,
      serverUptime: Math.round(process.uptime()),
      nodeEnv: process.env.NODE_ENV || "development",
      memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    },
  });
};
