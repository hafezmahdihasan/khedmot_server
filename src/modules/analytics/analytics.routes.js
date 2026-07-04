import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectAdmin } from "../../middlewares/protect.js";
import { authorizeAdmin } from "../../middlewares/authorize.js";
import {
  analyticsLimiter,
  generalLimiter,
} from "../../middlewares/rateLimiter.js";
import { pageViewSchema } from "./analytics.validator.js";
import {
  trackVisitorController,
  trackPageViewController,
  getVisitorStatsController,
  getPageViewStatsController,
  getDailyJobStatsController,
  getDailyTeacherStatsController,
  HasVistor,
} from "./analytics.controller.js";

const publicRouter = Router();
const adminRouter = Router();

// Public analytics routes
publicRouter.post("/visit", analyticsLimiter, trackVisitorController);
publicRouter.post("/hasVisitor", generalLimiter, HasVistor);
publicRouter.post(
  "/pageview",
  generalLimiter,
  validate(pageViewSchema),
  trackPageViewController,
);

// Admin analytics routes
adminRouter.get(
  "/visitors",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getVisitorStatsController,
);
adminRouter.get(
  "/pageviews",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getPageViewStatsController,
);
adminRouter.get(
  "/jobs",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getDailyJobStatsController,
);
adminRouter.get(
  "/teachers",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getDailyTeacherStatsController,
);

export {
  publicRouter as analyticsPublicRouter,
  adminRouter as analyticsAdminRouter,
};
