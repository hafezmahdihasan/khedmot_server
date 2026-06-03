import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import AnalyticsService from "./analytics.service.js";

const trackVisitorController = asyncHandler(async (req, res) => {
  // Check if visitor cookie already exists
  if (req.cookies && req.cookies.visitor_id) {
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Visitor already tracked",
      data: { isNew: false, visitorId: req.cookies.visitor_id },
    });
  }

  const result = await AnalyticsService.trackVisitor(req);

  // Set visitor cookie (1 year, accessible to JS for pageview tracking)
  res.cookie("visitor_id", result.visitorId, {
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Visitor tracked successfully",
    data: { isNew: true, visitorId: result.visitorId },
  });
});

const trackPageViewController = asyncHandler(async (req, res) => {
  const visitorId = req.cookies?.visitor_id || req.body.visitorId;
  const { page } = req.body;

  if (!visitorId) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Visitor ID is required. Call /visit first.",
    });
  }

  await AnalyticsService.trackPageView(visitorId, page, req);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Page view tracked successfully",
  });
});

const getVisitorStatsController = asyncHandler(async (req, res) => {
  const { timeframe, groupBy } = req.query;

  const stats = await AnalyticsService.getVisitorStats({ timeframe, groupBy });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Visitor stats fetched successfully",
    data: stats,
  });
});

const getPageViewStatsController = asyncHandler(async (req, res) => {
  const { timeframe } = req.query;

  const stats = await AnalyticsService.getPageViewStats({ timeframe });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Page view stats fetched successfully",
    data: stats,
  });
});

const getDailyJobStatsController = asyncHandler(async (req, res) => {
  const stats = await AnalyticsService.getDailyJobStats();

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job stats fetched successfully",
    data: stats,
  });
});

const getDailyTeacherStatsController = asyncHandler(async (req, res) => {
  const stats = await AnalyticsService.getDailyTeacherStats();

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Teacher stats fetched successfully",
    data: stats,
  });
});

export {
  trackVisitorController,
  trackPageViewController,
  getVisitorStatsController,
  getPageViewStatsController,
  getDailyJobStatsController,
  getDailyTeacherStatsController,
};
