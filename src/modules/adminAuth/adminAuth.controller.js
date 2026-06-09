/* eslint-disable no-unused-vars */
import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import AdminAuthService from "./adminAuth.service.js";
import {
  generateAdminToken,
  verifyAdminRefreshToken,
} from "../../utils/generateToken.js";
import {
  setRefreshTokenCookie,
  clearAllTokenCookies,
} from "../../utils/setCookie.js";
import Admin from "./admin.model.js";
import AppError from "../../utils/AppError.js";

const loginController = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const admin = await AdminAuthService.login(email, password);

  const tokens = generateAdminToken({ id: admin._id });

  // Set ONLY refresh token in HTTP-only cookie
  setRefreshTokenCookie(res, "admin_refresh_token", tokens.refreshToken);

  // Return access token in response body for frontend to store in memory
  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Login successful",
    data: {
      accessToken: tokens.accessToken,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    },
  });
});

const refreshTokenController = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies?.admin_refresh_token;

  if (!refreshToken) {
    return next(
      new AppError("No refresh token provided", StatusCodes.UNAUTHORIZED),
    );
  }

  try {
    const decoded = verifyAdminRefreshToken(refreshToken);

    if (decoded.type !== "refresh") {
      return next(
        new AppError("Invalid refresh token", StatusCodes.UNAUTHORIZED),
      );
    }

    const admin = await Admin.findById(decoded.id).select("-password");

    if (!admin || !admin.isActive) {
      clearAllTokenCookies(res, ["admin_refresh_token"]);
      return next(
        new AppError("User not found or deactivated", StatusCodes.UNAUTHORIZED),
      );
    }

    // Generate new token pair
    const tokens = generateAdminToken({ id: admin._id });

    // Set new refresh token in cookie
    const shouldRefreshToken = decoded.exp * 1000 < Date.now(); // You can add logic to determine if a new refresh token should be issued
    if (shouldRefreshToken) {
      setRefreshTokenCookie(res, "admin_refresh_token", tokens.refreshToken);
    }
    // Return new access token in response
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: tokens.accessToken,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    });
  } catch (error) {
    clearAllTokenCookies(res, ["admin_refresh_token"]);
    return next(
      new AppError(
        "Invalid or expired refresh token",
        StatusCodes.UNAUTHORIZED,
      ),
    );
  }
});

const magicLoginController = asyncHandler(async (req, res, next) => {
  const { token } = req.params;

  const admin = await AdminAuthService.verifyMagicToken(token);

  const tokens = generateAdminToken({ id: admin._id });

  setRefreshTokenCookie(res, "admin_refresh_token", tokens.refreshToken);

  const redirectUrl = `${process.env.DASHBOARD_URL}?auth=success&token=${tokens.accessToken}`;

  if (req.headers.accept && req.headers.accept.includes("application/json")) {
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Magic login successful",
      data: {
        accessToken: tokens.accessToken,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    });
  }

  return res.redirect(redirectUrl);
});

const logoutController = asyncHandler(async (req, res, next) => {
  clearAllTokenCookies(res, ["admin_refresh_token"]);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Logged out successfully",
  });
});

const changePasswordController = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const result = await AdminAuthService.changePassword(
    req.admin._id,
    currentPassword,
    newPassword,
  );

  // Force re-login after password change
  clearAllTokenCookies(res, ["admin_refresh_token"]);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Password changed successfully. Please login again.",
  });
});

// ... rest of the controllers remain the same (forgotPassword, resetPassword)
const forgotPasswordController = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const result = await AdminAuthService.sendForgotPasswordEmail(email);
  return res
    .status(StatusCodes.OK)
    .json({ success: true, message: result.message });
});

const resetPasswordController = asyncHandler(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;
  const result = await AdminAuthService.resetPassword(token, password);
  return res
    .status(StatusCodes.OK)
    .json({ success: true, message: result.message });
});

export {
  loginController,
  forgotPasswordController,
  resetPasswordController,
  magicLoginController,
  logoutController,
  refreshTokenController,
  changePasswordController,
};
