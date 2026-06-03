// src/modules/adminAuth/adminAuth.service.js
import { StatusCodes } from "http-status-codes";
import dayjs from "dayjs";
import Admin from "./admin.model.js";
import AppError from "../../utils/AppError.js";
import { comparePassword, hashPassword } from "../../utils/hashPassword.js";
import {
  generateCryptoToken,
  hashToken,
} from "../../utils/generateCryptoToken.js";
import sendEmail from "../../utils/sendEmail.js";
import { adminPasswordResetEmail } from "../../config/emailTemplates.js";

class AdminAuthService {
  static async login(email, password) {
    const admin = await Admin.findOne({ email }).select("+password");

    if (!admin) {
      throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);
    }

    if (!admin.isActive) {
      throw new AppError(
        "Your account has been deactivated",
        StatusCodes.FORBIDDEN,
      );
    }

    const isMatch = await comparePassword(password, admin.password);

    if (!isMatch) {
      throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);
    }

    return admin;
  }

  static async sendForgotPasswordEmail(email) {
    const admin = await Admin.findOne({ email });

    if (!admin) {
      throw new AppError(
        "No admin found with this email",
        StatusCodes.NOT_FOUND,
      );
    }

    const rawToken = generateCryptoToken();
    const hashedToken = hashToken(rawToken);

    admin.resetToken = hashedToken;
    admin.resetTokenExpiry = dayjs()
      .add(parseInt(process.env.RESET_TOKEN_EXPIRES_MIN), "minute")
      .toDate();
    await admin.save();

    const resetLink = `${process.env.DASHBOARD_URL}/reset-password/${rawToken}`;
    const { subject, html } = adminPasswordResetEmail({
      name: admin.name,
      resetLink,
    });

    await sendEmail({ to: admin.email, subject, html });

    return { message: "Password reset link sent to your email" };
  }

  static async resetPassword(token, newPassword) {
    const hashedToken = hashToken(token);

    const admin = await Admin.findOne({
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: dayjs().toDate() },
    });

    if (!admin) {
      throw new AppError(
        "Invalid or expired reset token",
        StatusCodes.BAD_REQUEST,
      );
    }

    admin.password = await hashPassword(newPassword);
    admin.resetToken = null;
    admin.resetTokenExpiry = null;
    await admin.save();

    return { message: "Password reset successfully" };
  }

  static async verifyMagicToken(token) {
    const hashedToken = hashToken(token);

    const admin = await Admin.findOne({
      magicToken: hashedToken,
      magicTokenExpiry: { $gt: dayjs().toDate() },
    });

    if (!admin) {
      throw new AppError(
        "Invalid or expired magic token",
        StatusCodes.BAD_REQUEST,
      );
    }

    admin.magicToken = null;
    admin.magicTokenExpiry = null;
    await admin.save();

    return admin;
  }

  static async changePassword(adminId, currentPassword, newPassword) {
    const admin = await Admin.findById(adminId).select("+password");

    if (!admin) {
      throw new AppError("Admin not found", StatusCodes.NOT_FOUND);
    }

    const isMatch = await comparePassword(currentPassword, admin.password);

    if (!isMatch) {
      throw new AppError(
        "Current password is incorrect",
        StatusCodes.BAD_REQUEST,
      );
    }

    admin.password = await hashPassword(newPassword);
    await admin.save();

    return { message: "Password changed successfully" };
  }
}

export default AdminAuthService;
