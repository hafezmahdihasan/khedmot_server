// src/modules/hirerAuth/hirerAuth.routes.js
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectHirer } from "../../middlewares/protect.js";
import {
  // authLimiter,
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
} from "./hirerAuth.validator.js";
import {
  registerController,
  loginController,
  forgotPasswordController,
  resetPasswordController,
  refreshTokenController,
  logoutController,
  changePasswordController,
  getProfileController,
  updateProfileController,
} from "./hirerAuth.controller.js";

const router = Router();

// Public routes
router.post(
  "/register",
  // authLimiter,
  validate(registerSchema),
  verifyRecaptchaMiddleware,
  registerController,
);
router.post(
  "/login",
  // authLimiter,
  validate(loginSchema),
  verifyRecaptchaMiddleware,
  loginController,
);
router.post(
  "/forgot-password",
  // forgotPasswordLimiter,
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
router.post("/logout", protectHirer, logoutController);
router.post(
  "/change-password",
  protectHirer,
  validate(changePasswordSchema),
  changePasswordController,
);

// Profile routes
const hirerProfileRouter = Router();
hirerProfileRouter.get("/me", protectHirer, getProfileController);
hirerProfileRouter.put(
  "/me",
  protectHirer,
  validate(updateProfileSchema),
  updateProfileController,
);

export default router;
export { hirerProfileRouter };
