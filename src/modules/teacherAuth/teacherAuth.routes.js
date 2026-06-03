// src/modules/teacherAuth/teacherAuth.routes.js
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectTeacher } from "../../middlewares/protect.js";
import { protectHirer } from "../../middlewares/protect.js";
import {
  authLimiter,
  forgotPasswordLimiter,
} from "../../middlewares/rateLimiter.js";
import { verifyRecaptchaMiddleware } from "../../middlewares/recaptcha.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
} from "./teacherAuth.validator.js";
import {
  registerController,
  loginController,
  forgotPasswordController,
  resetPasswordController,
  logoutController,
  refreshTokenController,
  changePasswordController,
  getProfileController,
  updateProfileController,
  getFavouritesController,
  addFavouriteController,
  removeFavouriteController,
  getPublicTeachersController,
  getPublicTeacherController,
} from "./teacherAuth.controller.js";

const router = Router();

// Public routes
router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  verifyRecaptchaMiddleware,
  registerController,
);
router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  verifyRecaptchaMiddleware,
  loginController,
);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  forgotPasswordController,
);
router.post(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  resetPasswordController,
);
router.get("/refresh-token", refreshTokenController); // No auth middleware, uses cookie

// Protected routes
router.post("/logout", protectTeacher, logoutController);
router.post(
  "/change-password",
  protectTeacher,
  validate(changePasswordSchema),
  changePasswordController,
);

// Profile routes
const teacherProfileRouter = Router();
teacherProfileRouter.get("/me", protectTeacher, getProfileController);
teacherProfileRouter.put(
  "/me",
  protectTeacher,
  validate(updateProfileSchema),
  updateProfileController,
);
teacherProfileRouter.get(
  "/me/favourites",
  protectTeacher,
  getFavouritesController,
);
teacherProfileRouter.post(
  "/me/favourites/:jobId",
  protectTeacher,
  addFavouriteController,
);
teacherProfileRouter.delete(
  "/me/favourites/:jobId",
  protectTeacher,
  removeFavouriteController,
);

// Public teacher browsing routes
const teacherBrowseRouter = Router();
teacherBrowseRouter.get("/", protectHirer, getPublicTeachersController);
teacherBrowseRouter.get("/:id", protectHirer, getPublicTeacherController);

export default router;
export { teacherProfileRouter, teacherBrowseRouter };
