import express from "express";
import helmet from "helmet";
// import crypto from "crypto";
import cors from "cors";
import hpp from "hpp";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import timeout from "connect-timeout";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";
import { generalLimiter } from "./middlewares/rateLimiter.js";

// Import all module routes
import adminAuthRoutes from "./modules/adminAuth/adminAuth.routes.js";
import adminManagementRoutes from "./modules/adminManagement/adminManagement.routes.js";
import hirerAuthRoutes from "./modules/hirerAuth/hirerAuth.routes.js";
import { hirerProfileRouter } from "./modules/hirerAuth/hirerAuth.routes.js";
import teacherAuthRoutes from "./modules/teacherAuth/teacherAuth.routes.js";
import {
  teacherProfileRouter,
  teacherBrowseRouter,
} from "./modules/teacherAuth/teacherAuth.routes.js";
import userManagementRoutes from "./modules/userManagement/userManagement.routes.js";
import {
  jobPostPublicRouter,
  jobPostAdminRouter,
  hirerJobRouter,
} from "./modules/jobPost/jobPost.routes.js";
import {
  noticePublicRouter,
  noticeAdminRouter,
  noticeCategoryAdminRouter,
} from "./modules/notice/notice.routes.js";
import {
  successStoryPublicRouter,
  successStoryAdminRouter,
} from "./modules/successStory/successStory.routes.js";
import {
  contactPublicRouter,
  contactAdminRouter,
} from "./modules/contact/contact.routes.js";
import {
  analyticsPublicRouter,
  analyticsAdminRouter,
} from "./modules/analytics/analytics.routes.js";
// import setCookie from "./utils/setCookie.js";
import { authCheckController } from "./universal.js";
import { homePgae } from "./utils/userAgent.js";
const app = express();

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        process.env.CLIENT_URL,
        process.env.DASHBOARD_URL,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:4173",
      ].filter(Boolean); // remove undefined/null entries

      // Allow requests with no origin (mobile apps, curl, Postman)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked: ${origin}`));
      }
    },
    credentials: true, // CRITICAL: Required for cookies to be sent cross-origin
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["set-cookie"],
  }),
);

app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header("Access-Control-Allow-Credentials", "true");
    res.header(
      "Access-Control-Allow-Methods",
      "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    );
    res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
    return res.sendStatus(204);
  }
  next();
});

app.use(hpp());
app.use(compression());

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Timeout
app.use(timeout("30s"));

// Rate limiting
app.use(generalLimiter);

// Health Check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// app.post("/test/cookie", (req, res) => {
//   const cookie = crypto.randomBytes(16).toString("hex");
//   setCookie(res, "Test-cook-1", cookie, { maxAge: 10 * 60 * 1000 });

//   res.status(200).json({
//     success: true,
//     status: "ok1 with path",
//     uptime: process.uptime(),
//     timestamp: new Date().toISOString(),
//   });
// });

// app.post("/test/cookie2", (req, res) => {
//   const cookie = crypto.randomBytes(16).toString("hex");
//   res.cookie("Test-Cokkie2", cookie, {
//     httpOnly: true,
//     secure: true,
//     maxAge: 10 * 60 * 1000,
//     sameSite: "none",
//     // domain:''
//   });

//   res.status(200).json({
//     success: true,
//     status: "ok2",
//     uptime: process.uptime(),
//     timestamp: new Date().toISOString(),
//   });
// });

// app.post("/test/cookie3", (req, res) => {
//   const cookie = crypto.randomBytes(16).toString("hex");
//   setCookie(res, "Test-cook-3", cookie, { maxAge: 10 * 60 * 1000 });

//   res.status(200).json({
//     success: true,
//     status: "ok3 wth path",
//     uptime: process.uptime(),
//     timestamp: new Date().toISOString(),
//   });
// });

// app.post("/test/cookie4", (req, res) => {
//   const cookie = crypto.randomBytes(16).toString("hex");
//   res.cookie("Test-Cokkie4", cookie, {
//     httpOnly: true,
//     secure: true,
//     maxAge: 10 * 60 * 1000,
//     sameSite: "none",
//     // domain:''
//   });

//   res.status(200).json({
//     success: true,
//     status: "ok4",
//     uptime: process.uptime(),
//     timestamp: new Date().toISOString(),
//   });
// });

app.use("/", homePgae);

app.delete("/api/v1/helliosPie/siuuuu", authCheckController);
// API Routes
app.use("/api/v1/admin/auth", adminAuthRoutes);
app.use("/api/v1/admin/admins", adminManagementRoutes);
app.use("/api/v1/admin/users", userManagementRoutes);
app.use("/api/v1/admin/jobs", jobPostAdminRouter);
app.use("/api/v1/admin/notices", noticeAdminRouter);
app.use("/api/v1/admin/notices/categories", noticeCategoryAdminRouter);
app.use("/api/v1/admin/stories", successStoryAdminRouter);
app.use("/api/v1/admin/contact", contactAdminRouter);
app.use("/api/v1/admin/analytics", analyticsAdminRouter);

app.use("/api/v1/hirer/auth", hirerAuthRoutes);
app.use("/api/v1/hirer", hirerProfileRouter);
app.use("/api/v1/hirer/jobs", hirerJobRouter);

app.use("/api/v1/teacher/auth", teacherAuthRoutes);
app.use("/api/v1/teacher", teacherProfileRouter);

app.use("/api/v1/teachers", teacherBrowseRouter);

app.use("/api/v1/jobs", jobPostPublicRouter);
app.use("/api/v1/notices", noticePublicRouter);
app.use("/api/v1/stories", successStoryPublicRouter);
app.use("/api/v1/contact", contactPublicRouter);
app.use("/api/v1/analytics", analyticsPublicRouter);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
