// src/modules/successStory/successStory.routes.js
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectTeacher, protectAdmin } from "../../middlewares/protect.js";
import { authorizeAdmin } from "../../middlewares/authorize.js";
import { upload } from "../../middlewares/upload.js";
import { verifyRecaptchaMiddleware } from "../../middlewares/recaptcha.js";
import {
  createStorySchema,
  updateStorySchema,
} from "./successStory.validator.js";
import {
  createStoryController,
  getPublicStoriesController,
  getPublicStoryController,
  updateStoryController,
  deleteStoryController,
  getAdminStoriesController,
  approveStoryController,
  adminDeleteStoryController,
} from "./successStory.controller.js";

const publicRouter = Router();
const adminRouter = Router();

// Public routes
publicRouter.get("/", getPublicStoriesController);
publicRouter.get("/:id", getPublicStoryController);

// Teacher routes
publicRouter.post(
  "/",
  protectTeacher,
  verifyRecaptchaMiddleware,
  upload.single("image"),
  validate(createStorySchema),
  createStoryController,
);
publicRouter.put(
  "/:id",
  protectTeacher,
  upload.single("image"),
  validate(updateStorySchema),
  updateStoryController,
);
publicRouter.delete("/:id", protectTeacher, deleteStoryController);

// Admin routes
adminRouter.get(
  "/",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getAdminStoriesController,
);
adminRouter.patch(
  "/:id/approve",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  approveStoryController,
);
adminRouter.delete(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin"),
  adminDeleteStoryController,
);

export {
  publicRouter as successStoryPublicRouter,
  adminRouter as successStoryAdminRouter,
};
