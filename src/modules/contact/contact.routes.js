import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectAdmin } from "../../middlewares/protect.js";
import { authorizeAdmin } from "../../middlewares/authorize.js";
import { contactLimiter } from "../../middlewares/rateLimiter.js";
import { verifyRecaptchaMiddleware } from "../../middlewares/recaptcha.js";
import { createContactSchema, bulkDeleteSchema } from "./contact.validator.js";
import {
  submitContactController,
  getMessagesController,
  deleteMessageController,
  bulkDeleteMessagesController,
} from "./contact.controller.js";

const publicRouter = Router();
const adminRouter = Router();

// Public route
publicRouter.post(
  "/",
  // contactLimiter,
  validate(createContactSchema),
  verifyRecaptchaMiddleware,
  submitContactController,
);

// Admin routes
adminRouter.get(
  "/",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  getMessagesController,
);
adminRouter.delete(
  "/:id",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  deleteMessageController,
);
adminRouter.post(
  "/bulk-delete",
  protectAdmin,
  authorizeAdmin("Super_Admin", "Admin", "Moderator"),
  validate(bulkDeleteSchema),
  bulkDeleteMessagesController,
);

export {
  publicRouter as contactPublicRouter,
  adminRouter as contactAdminRouter,
};
