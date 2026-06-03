// src/middlewares/protect.js
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import Admin from "../modules/adminAuth/admin.model.js";
import Hirer from "../modules/hirerAuth/hirer.model.js";
import Teacher from "../modules/teacherAuth/teacher.model.js";
import {
  verifyAdminRefreshToken,
  verifyUserRefreshToken,
} from "../utils/generateToken.js";

// Get access token from Authorization header only
const getAccessToken = (req) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    return req.headers.authorization.split(" ")[1];
  }
  return null;
};

// Get refresh token from HTTP-only cookie only
const getRefreshToken = (req, cookieName) => {
  if (req.cookies && req.cookies[cookieName]) {
    return req.cookies[cookieName];
  }
  return null;
};

const protectAdmin = asyncHandler(async (req, res, next) => {
  const accessToken = getAccessToken(req);

  // If no access token, check if refresh token exists to return appropriate error
  if (!accessToken) {
    const refreshToken = getRefreshToken(req, "admin_refresh_token");
    if (refreshToken) {
      return next(
        new AppError(
          "Access token expired. Please refresh token.",
          StatusCodes.UNAUTHORIZED,
          "TOKEN_EXPIRED",
        ),
      );
    }
    return next(
      new AppError(
        "Not authorized, no token provided",
        StatusCodes.UNAUTHORIZED,
      ),
    );
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_ADMIN_SECRET);

    if (decoded.type !== "access") {
      return next(
        new AppError("Invalid access token", StatusCodes.UNAUTHORIZED),
      );
    }

    const admin = await Admin.findById(decoded.id).select("-password");

    if (!admin) {
      return next(new AppError("Admin not found", StatusCodes.UNAUTHORIZED));
    }

    if (!admin.isActive) {
      return next(
        new AppError(
          "Your account has been deactivated",
          StatusCodes.FORBIDDEN,
        ),
      );
    }

    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(
        new AppError(
          "Access token expired",
          StatusCodes.UNAUTHORIZED,
          "TOKEN_EXPIRED",
        ),
      );
    }
    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token", StatusCodes.UNAUTHORIZED));
    }
    return next(error);
  }
});

const protectHirer = asyncHandler(async (req, res, next) => {
  const accessToken = getAccessToken(req);

  if (!accessToken) {
    const refreshToken = getRefreshToken(req, "hirer_refresh_token");
    if (refreshToken) {
      return next(
        new AppError(
          "Access token expired. Please refresh token.",
          StatusCodes.UNAUTHORIZED,
          "TOKEN_EXPIRED",
        ),
      );
    }
    return next(
      new AppError(
        "Not authorized, no token provided",
        StatusCodes.UNAUTHORIZED,
      ),
    );
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);

    if (decoded.type !== "access" || decoded.userType !== "hirer") {
      return next(new AppError("Invalid token type", StatusCodes.UNAUTHORIZED));
    }

    const hirer = await Hirer.findById(decoded.id).select("-password");

    if (!hirer) {
      return next(new AppError("Hirer not found", StatusCodes.UNAUTHORIZED));
    }

    if (!hirer.isActive) {
      return next(
        new AppError(
          "Your account has been deactivated",
          StatusCodes.FORBIDDEN,
        ),
      );
    }

    req.hirer = hirer;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(
        new AppError(
          "Access token expired",
          StatusCodes.UNAUTHORIZED,
          "TOKEN_EXPIRED",
        ),
      );
    }
    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token", StatusCodes.UNAUTHORIZED));
    }
    return next(error);
  }
});

const protectTeacher = asyncHandler(async (req, res, next) => {
  const accessToken = getAccessToken(req);

  if (!accessToken) {
    const refreshToken = getRefreshToken(req, "teacher_refresh_token");
    if (refreshToken) {
      return next(
        new AppError(
          "Access token expired. Please refresh token.",
          StatusCodes.UNAUTHORIZED,
          "TOKEN_EXPIRED",
        ),
      );
    }
    return next(
      new AppError(
        "Not authorized, no token provided",
        StatusCodes.UNAUTHORIZED,
      ),
    );
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);

    if (decoded.type !== "access" || decoded.userType !== "teacher") {
      return next(new AppError("Invalid token type", StatusCodes.UNAUTHORIZED));
    }

    const teacher = await Teacher.findById(decoded.id).select("-password");

    if (!teacher) {
      return next(new AppError("Teacher not found", StatusCodes.UNAUTHORIZED));
    }

    if (!teacher.isActive) {
      return next(
        new AppError(
          "Your account has been deactivated",
          StatusCodes.FORBIDDEN,
        ),
      );
    }

    req.teacher = teacher;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(
        new AppError(
          "Access token expired",
          StatusCodes.UNAUTHORIZED,
          "TOKEN_EXPIRED",
        ),
      );
    }
    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token", StatusCodes.UNAUTHORIZED));
    }
    return next(error);
  }
});

const optionalTeacher = asyncHandler(async (req, res, next) => {
  const accessToken = getAccessToken(req);

  if (!accessToken) {
    return next();
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);

    if (decoded.type !== "access" || decoded.userType !== "teacher") {
      return next();
    }

    const teacher = await Teacher.findById(decoded.id).select("-password");

    if (teacher && teacher.isActive) {
      req.teacher = teacher;
    }

    next();
  } catch (error) {
    // Token invalid or expired, just continue without auth
    next();
  }
});

export { protectAdmin, protectHirer, protectTeacher, optionalTeacher };
