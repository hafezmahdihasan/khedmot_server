// src/modules/hirerAuth/hirerAuth.controller.js
import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import HirerAuthService from "./hirerAuth.service.js";
import {
  generateHirerToken,
  verifyUserRefreshToken,
} from "../../utils/generateToken.js";
import {
  setRefreshTokenCookie,
  clearAllTokenCookies,
} from "../../utils/setCookie.js";
import Hirer from "./hirer.model.js";
import AppError from "../../utils/AppError.js";

const registerController = asyncHandler(async (req, res, next) => {
  const hirer = await HirerAuthService.register(req.body);

  const tokens = generateHirerToken({ id: hirer._id });

  setRefreshTokenCookie(res, "hirer_refresh_token", tokens.refreshToken);

  res.status(StatusCodes.CREATED).json({
    success: true,
    message: "Registration successful",
    data: {
      accessToken: tokens.accessToken,
      hirer,
    },
  });
});

const loginController = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const hirer = await HirerAuthService.login(email, password);

  const tokens = generateHirerToken({ id: hirer._id });

  setRefreshTokenCookie(res, "hirer_refresh_token", tokens.refreshToken);

  const hirerObj = hirer.toObject();
  delete hirerObj.password;
  delete hirerObj.magicToken;
  delete hirerObj.magicTokenExpiry;
  delete hirerObj.resetToken;
  delete hirerObj.resetTokenExpiry;

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Login successful",
    data: {
      accessToken: tokens.accessToken,
      hirer: hirerObj,
    },
  });
});

const refreshTokenController = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies?.hirer_refresh_token;

  if (!refreshToken) {
    return next(
      new AppError("No refresh token provided", StatusCodes.UNAUTHORIZED),
    );
  }

  try {
    const decoded = verifyUserRefreshToken(refreshToken);

    if (decoded.type !== "refresh" || decoded.userType !== "hirer") {
      return next(
        new AppError("Invalid refresh token", StatusCodes.UNAUTHORIZED),
      );
    }

    const hirer = await Hirer.findById(decoded.id).select("-password");

    if (!hirer || !hirer.isActive) {
      clearAllTokenCookies(res, ["hirer_refresh_token"]);
      return next(
        new AppError("User not found or deactivated", StatusCodes.UNAUTHORIZED),
      );
    }

    const tokens = generateHirerToken({ id: hirer._id });

    setRefreshTokenCookie(res, "hirer_refresh_token", tokens.refreshToken);

    const hirerObj = hirer.toObject();
    delete hirerObj.password;
    delete hirerObj.magicToken;
    delete hirerObj.magicTokenExpiry;
    delete hirerObj.resetToken;
    delete hirerObj.resetTokenExpiry;

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: tokens.accessToken,
        hirer: hirerObj,
      },
    });
  } catch (error) {
    clearAllTokenCookies(res, ["hirer_refresh_token"]);
    return next(
      new AppError(
        "Invalid or expired refresh token",
        StatusCodes.UNAUTHORIZED,
      ),
    );
  }
});

const logoutController = asyncHandler(async (req, res, next) => {
  clearAllTokenCookies(res, ["hirer_refresh_token"]);

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Logged out successfully",
  });
});

const changePasswordController = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const result = await HirerAuthService.changePassword(
    req.hirer._id,
    currentPassword,
    newPassword,
  );

  clearAllTokenCookies(res, ["hirer_refresh_token"]);

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Password changed successfully. Please login again.",
  });
});

// ... rest of controllers remain similar
const forgotPasswordController = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const result = await HirerAuthService.sendForgotPasswordEmail(email);
  res.status(StatusCodes.OK).json({ success: true, message: result.message });
});

const resetPasswordController = asyncHandler(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;
  const result = await HirerAuthService.resetPassword(token, password);
  res.status(StatusCodes.OK).json({ success: true, message: result.message });
});

const getProfileController = asyncHandler(async (req, res, next) => {
  const hirerObj = req.hirer.toObject();
  delete hirerObj.password;
  delete hirerObj.magicToken;
  delete hirerObj.magicTokenExpiry;
  delete hirerObj.resetToken;
  delete hirerObj.resetTokenExpiry;

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Profile fetched successfully",
    data: { hirer: hirerObj },
  });
});

const updateProfileController = asyncHandler(async (req, res, next) => {
  const hirer = await HirerAuthService.updateProfile(req.hirer._id, req.body);

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Profile updated successfully",
    data: { hirer },
  });
});

export {
  registerController,
  loginController,
  forgotPasswordController,
  resetPasswordController,
  refreshTokenController,
  logoutController,
  changePasswordController,
  getProfileController,
  updateProfileController,
};
