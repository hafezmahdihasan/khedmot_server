// src/modules/notice/notice.routes.js
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectAdmin } from "../../middlewares/protect.js";
import { authorizeAdmin } from "../../middlewares/authorize.js";
import { upload } from "../../middlewares/upload.js";
import {
  createNoticeCategorySchema,
  updateNoticeCategorySchema,
  createNoticeSchema,
  updateNoticeSchema,
} from "./notice.validator.js";
import {
  createCategoryController,
  listCategoriesController,
  updateCategoryController,
  deleteCategoryController,
  createNoticeController,
  getNoticesController,
  getNoticeBySlugController,
  updateNoticeController,
  deleteNoticeController,
  listAdminNoticesController,
  getNoticeByIdController,
} from "./notice.controller.js";

const publicRouter = Router();
const adminRouter = Router();
const adminCategoryRouter = Router();

// Public routes
publicRouter.get("/", getNoticesController);
publicRouter.get("/categories", listCategoriesController);
publicRouter.get("/:slug", getNoticeBySlugController);

// Admin category routes
adminCategoryRouter.post(
  "/",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin"),
  validate(createNoticeCategorySchema),
  createCategoryController,
);
adminCategoryRouter.put(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin"),
  validate(updateNoticeCategorySchema),
  updateCategoryController,
);
adminCategoryRouter.delete(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin"),
  deleteCategoryController,
);

// Admin notice routes
adminRouter.get(
  "/",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  listAdminNoticesController,
);

adminRouter.get(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getNoticeByIdController,
);

adminRouter.post(
  "/",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin"),
  upload.single("image"),
  validate(createNoticeSchema),
  createNoticeController,
);
adminRouter.put(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin"),
  upload.single("image"),
  validate(updateNoticeSchema),
  updateNoticeController,
);
adminRouter.delete(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin"),
  deleteNoticeController,
);

export {
  publicRouter as noticePublicRouter,
  adminRouter as noticeAdminRouter,
  adminCategoryRouter as noticeCategoryAdminRouter,
};
