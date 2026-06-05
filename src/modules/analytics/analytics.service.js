import { v4 as uuidv4 } from "uuid";
import { UAParser } from "ua-parser-js";
import dayjs from "dayjs";
import Visitor from "./visitor.model.js";
import PageView from "./pageView.model.js";
import JobPost from "../jobPost/jobPost.model.js";
import Teacher from "../teacherAuth/teacher.model.js";
import getGeoFromIp from "../../utils/ipGeoLookup.js";
import { cacheGet, cacheSet } from "../../config/redis.js";

class AnalyticsService {
  static async trackVisitor(req) {
    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress;

    const userAgent = req.headers["user-agent"];
    const parser = new UAParser(userAgent);
    const parsedUA = parser.getResult();

    const geoData = await getGeoFromIp(ip);

    const visitorId = uuidv4();

    await Visitor.create({
      visitorId,
      country: geoData.country,
      city: geoData.city,
      region: geoData.region,
      ipAddress: ip,
      userAgent: `${parsedUA.browser.name || "Unknown"} ${parsedUA.browser.version || ""} on ${parsedUA.os.name || "Unknown"}`,
      isNew: true,
    });

    return { visitorId, isNew: true };
  }

  static async trackPageView(visitorId, page, req) {
    let isAuthenticated = false;
    let userId = null;
    let userType = null;

    if (req.teacher) {
      isAuthenticated = true;
      userId = req.teacher._id.toString();
      userType = "teacher";
    } else if (req.hirer) {
      isAuthenticated = true;
      userId = req.hirer._id.toString();
      userType = "hirer";
    }

    await PageView.create({
      visitorId,
      page,
      isAuthenticated,
      userId,
      userType,
    });

    return { success: true };
  }

  static getDateRange(timeframe) {
    const now = dayjs();

    switch (timeframe) {
      case "daily":
        return {
          start: now.subtract(7, "day").startOf("day").toDate(),
          end: now.endOf("day").toDate(),
          groupFormat: "%Y-%m-%d",
        };
      case "weekly":
        return {
          start: now.subtract(4, "week").startOf("week").toDate(),
          end: now.endOf("week").toDate(),
          groupFormat: "%Y-%U",
        };
      case "monthly":
        return {
          start: now.subtract(12, "month").startOf("month").toDate(),
          end: now.endOf("month").toDate(),
          groupFormat: "%Y-%m",
        };
      case "annually":
        return {
          start: now.subtract(5, "year").startOf("year").toDate(),
          end: now.endOf("year").toDate(),
          groupFormat: "%Y",
        };
      default:
        return {
          start: now.subtract(7, "day").startOf("day").toDate(),
          end: now.endOf("day").toDate(),
          groupFormat: "%Y-%m-%d",
        };
    }
  }

  static async getVisitorStats({ timeframe, groupBy }) {
    const cacheKey = `analytics:visitors:${timeframe}:${groupBy}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const { start, end } = this.getDateRange(timeframe);
    const groupField = `$${groupBy}`;

    const pipeline = [
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: groupField,
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ];

    const results = await Visitor.aggregate(pipeline);

    const chartData = {
      labels: results.map((r) => r._id || "Unknown"),
      datasets: [
        {
          label: "Visitors",
          data: results.map((r) => r.count),
        },
      ],
    };

    await cacheSet(cacheKey, chartData, 1800); // 30 minutes TTL

    return chartData;
  }

  static async getPageViewStats({ timeframe }) {
    const cacheKey = `analytics:pageviews:${timeframe}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const { start, end } = this.getDateRange(timeframe);

    const pipeline = [
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: "$page",
          totalViews: { $sum: 1 },
          uniqueVisitors: { $addToSet: "$visitorId" },
          authenticatedViews: {
            $sum: { $cond: ["$isAuthenticated", 1, 0] },
          },
        },
      },
      {
        $project: {
          page: "$_id",
          totalViews: 1,
          uniqueVisitors: { $size: "$uniqueVisitors" },
          authenticatedViews: 1,
        },
      },
      {
        $sort: { totalViews: -1 },
      },
    ];

    const results = await PageView.aggregate(pipeline);

    const chartData = {
      labels: results.map((r) => r.page),
      datasets: [
        {
          label: "Total Views",
          data: results.map((r) => r.totalViews),
        },
        {
          label: "Unique Visitors",
          data: results.map((r) => r.uniqueVisitors),
        },
        {
          label: "Authenticated Views",
          data: results.map((r) => r.authenticatedViews),
        },
      ],
    };

    await cacheSet(cacheKey, chartData, 1800); // 30 minutes TTL

    return chartData;
  }

  static async getDailyJobStats() {
    const cacheKey = "analytics:jobs:daily";
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const thirtyDaysAgo = dayjs().subtract(30, "day").toDate();

    const pipeline = [
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ];

    const results = await JobPost.aggregate(pipeline);

    const chartData = {
      labels: results.map((r) => r._id),
      datasets: [
        {
          label: "Jobs Posted",
          data: results.map((r) => r.count),
        },
      ],
    };

    await cacheSet(cacheKey, chartData, 1800); // 30 minutes TTL

    return chartData;
  }

  static async getDailyTeacherStats() {
    const cacheKey = "analytics:teachers:daily";
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const thirtyDaysAgo = dayjs().subtract(30, "day").toDate();

    const pipeline = [
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ];

    const results = await Teacher.aggregate(pipeline);

    const chartData = {
      labels: results.map((r) => r._id),
      datasets: [
        {
          label: "Teachers Registered",
          data: results.map((r) => r.count),
        },
      ],
    };

    await cacheSet(cacheKey, chartData, 1800); // 30 minutes TTL

    return chartData;
  }
}

export default AnalyticsService;
