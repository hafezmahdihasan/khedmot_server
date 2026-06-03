// src/modules/adminAuth/adminAuth.routes.js
import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { protectAdmin } from "../../middlewares/protect.js";
import {
  authLimiter,
  forgotPasswordLimiter,
} from "../../middlewares/rateLimiter.js";
import {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "./adminAuth.validator.js";
import {
  loginController,
  forgotPasswordController,
  resetPasswordController,
  magicLoginController,
  logoutController,
  refreshTokenController,
  changePasswordController,
} from "./adminAuth.controller.js";

const router = Router();

router.post("/login", authLimiter, validate(loginSchema), loginController);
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
router.get("/magic-login/:token", magicLoginController);
router.post("/logout", protectAdmin, logoutController);
router.get("/refresh-token", refreshTokenController); // No auth required, only needs refresh cookie
router.post(
  "/change-password",
  protectAdmin,
  validate(changePasswordSchema),
  changePasswordController,
);

export default router;
