import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import TeacherAuthService from "./teacherAuth.service.js";
import {
  generateTeacherToken,
  verifyUserRefreshToken,
} from "../../utils/generateToken.js";
import {
  setRefreshTokenCookie,
  clearAllTokenCookies,
} from "../../utils/setCookie.js";
import Teacher from "./teacher.model.js";
import AppError from "../../utils/AppError.js";
import getPaginateOptions from "../../utils/paginateOptions.js";

const registerController = asyncHandler(async (req, res) => {
  const teacher = await TeacherAuthService.register(req.body);

  // Don't set tokens on registration - teacher needs admin approval first
  return res.status(StatusCodes.CREATED).json({
    success: true,
    message: "Registration successful. Your account is pending admin approval.",
    data: { teacher },
  });
});

const loginController = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const teacher = await TeacherAuthService.login(email, password);

  const tokens = generateTeacherToken({ id: teacher._id });

  setRefreshTokenCookie(res, "teacher_refresh_token", tokens.refreshToken);

  const teacherObj = teacher.toObject();
  delete teacherObj.password;
  delete teacherObj.magicToken;
  delete teacherObj.magicTokenExpiry;
  delete teacherObj.resetToken;
  delete teacherObj.resetTokenExpiry;

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Login successful",
    data: {
      accessToken: tokens.accessToken,
      teacher: teacherObj,
    },
  });
});

const refreshTokenController = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies?.teacher_refresh_token;

  if (!refreshToken) {
    return next(
      new AppError("No refresh token provided", StatusCodes.UNAUTHORIZED),
    );
  }

  try {
    const decoded = verifyUserRefreshToken(refreshToken);

    if (decoded.type !== "refresh" || decoded.userType !== "teacher") {
      return next(
        new AppError("Invalid refresh token", StatusCodes.UNAUTHORIZED),
      );
    }

    const teacher = await Teacher.findById(decoded.id).select("-password");

    if (!teacher || !teacher.isActive) {
      clearAllTokenCookies(res, ["teacher_refresh_token"]);
      return next(
        new AppError("User not found or deactivated", StatusCodes.UNAUTHORIZED),
      );
    }

    const tokens = generateTeacherToken({ id: teacher._id });

    const shouldRefreshToken = decoded.exp * 1000 < Date.now(); // You can add logic to determine if a new refresh token should be issued
    if (shouldRefreshToken) {
      setRefreshTokenCookie(res, "teacher_refresh_token", tokens.refreshToken);
    }

    const teacherObj = teacher.toObject();
    delete teacherObj.password;
    delete teacherObj.magicToken;
    delete teacherObj.magicTokenExpiry;
    delete teacherObj.resetToken;
    delete teacherObj.resetTokenExpiry;

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: tokens.accessToken,
        teacher: teacherObj,
      },
    });
  } catch (error) {
    clearAllTokenCookies(res, ["teacher_refresh_token"]);
    return next(
      new AppError(
        error.message || "Invalid or expired refresh token",
        StatusCodes.UNAUTHORIZED,
      ),
    );
  }
});

const logoutController = asyncHandler(async (req, res) => {
  clearAllTokenCookies(res, ["teacher_refresh_token"]);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Logged out successfully",
  });
});

const changePasswordController = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await TeacherAuthService.changePassword(
    req.teacher._id,
    currentPassword,
    newPassword,
  );

  clearAllTokenCookies(res, ["teacher_refresh_token"]);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Password changed successfully. Please login again.",
  });
});

// ... rest of the controllers remain the same
const forgotPasswordController = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const result = await TeacherAuthService.sendForgotPasswordEmail(email);
  return res
    .status(StatusCodes.OK)
    .json({ success: true, message: result.message });
});

const resetPasswordController = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  const result = await TeacherAuthService.resetPassword(token, password);
  return res
    .status(StatusCodes.OK)
    .json({ success: true, message: result.message });
});

const getProfileController = asyncHandler(async (req, res) => {
  const teacherObj = req.teacher.toObject();
  delete teacherObj.password;
  delete teacherObj.magicToken;
  delete teacherObj.magicTokenExpiry;
  delete teacherObj.resetToken;
  delete teacherObj.resetTokenExpiry;

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Profile fetched successfully",
    data: { teacher: teacherObj },
  });
});

const updateProfileController = asyncHandler(async (req, res) => {
  const teacher = await TeacherAuthService.updateProfile(
    req.teacher._id,
    req.body,
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Profile updated successfully",
    data: { teacher },
  });
});

const getFavouritesController = asyncHandler(async (req, res) => {
  const favourites = await TeacherAuthService.getFavourites(req.teacher._id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Favourites fetched successfully",
    data: { favourites },
  });
});

const addFavouriteController = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const favourites = await TeacherAuthService.addFavourite(
    req.teacher._id,
    jobId,
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job added to favourites",
    data: { favourites },
  });
});

const removeFavouriteController = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const favourites = await TeacherAuthService.removeFavourite(
    req.teacher._id,
    jobId,
  );

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Job removed from favourites",
    data: { favourites },
  });
});

const getPublicTeachersController = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginateOptions(req.query);
  const teachers = await TeacherAuthService.getPublicTeachers({ page, limit });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Teachers fetched successfully",
    data: teachers,
  });
});

const getPublicTeacherController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacher = await TeacherAuthService.getPublicTeacher(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: "Teacher fetched successfully",
    data: { teacher },
  });
});

export {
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
};
