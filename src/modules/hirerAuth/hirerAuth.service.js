// src/modules/hirerAuth/hirerAuth.service.js
import { StatusCodes } from "http-status-codes";
import dayjs from "dayjs";
import Hirer from "./hirer.model.js";
import AppError from "../../utils/AppError.js";
import { hashPassword, comparePassword } from "../../utils/hashPassword.js";
import {
  generateCryptoToken,
  hashToken,
} from "../../utils/generateCryptoToken.js";
import sendEmail from "../../utils/sendEmail.js";
import { hirerPasswordResetEmail } from "../../config/emailTemplates.js";

class HirerAuthService {
  static async register(data) {
    const existingHirer = await Hirer.findOne({ email: data.email });

    if (existingHirer) {
      throw new AppError("Email already registered", StatusCodes.CONFLICT);
    }

    const hashedPassword = await hashPassword(data.password);

    const hirer = await Hirer.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      madrashaName: data.madrashaName,
      professionalPosition: data.professionalPosition,
      lang: data.lang || "bn",
    });

    const hirerObj = hirer.toObject();
    delete hirerObj.password;

    return hirerObj;
  }

  static async login(email, password) {
    const hirer = await Hirer.findOne({ email }).select("+password");

    if (!hirer) {
      throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);
    }

    if (!hirer.isActive) {
      throw new AppError(
        "Your account has been deactivated",
        StatusCodes.FORBIDDEN,
      );
    }

    const isMatch = await comparePassword(password, hirer.password);

    if (!isMatch) {
      throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);
    }

    return hirer;
  }

  static async sendForgotPasswordEmail(email) {
    const hirer = await Hirer.findOne({ email });

    if (!hirer) {
      throw new AppError(
        "No account found with this email",
        StatusCodes.NOT_FOUND,
      );
    }

    const rawToken = generateCryptoToken();
    const hashedToken = hashToken(rawToken);

    hirer.resetToken = hashedToken;
    hirer.resetTokenExpiry = dayjs()
      .add(parseInt(process.env.RESET_TOKEN_EXPIRES_MIN), "minute")
      .toDate();
    await hirer.save();
    const resetLink = `${process.env.CLIENT_URL}/auth/reset-password/${rawToken}?type=hirer`;
    const { subject, html } = hirerPasswordResetEmail({
      name: hirer.name,
      resetLink,
    });

    await sendEmail({ to: hirer.email, subject, html });

    return { message: "Password reset link sent to your email" };
  }

  static async resetPassword(token, newPassword) {
    const hashedToken = hashToken(token);

    const hirer = await Hirer.findOne({
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: dayjs().toDate() },
    });

    if (!hirer) {
      throw new AppError(
        "Invalid or expired reset token",
        StatusCodes.BAD_REQUEST,
      );
    }

    hirer.password = await hashPassword(newPassword);
    hirer.resetToken = null;
    hirer.resetTokenExpiry = null;
    await hirer.save();

    return { message: "Password reset successfully" };
  }

  static async verifyMagicToken(token) {
    const hashedToken = hashToken(token);

    const hirer = await Hirer.findOne({
      magicToken: hashedToken,
      magicTokenExpiry: { $gt: dayjs().toDate() },
    });

    if (!hirer) {
      throw new AppError(
        "Invalid or expired magic token",
        StatusCodes.BAD_REQUEST,
      );
    }

    hirer.magicToken = null;
    hirer.magicTokenExpiry = null;
    await hirer.save();

    return hirer;
  }

  static async changePassword(hirerId, currentPassword, newPassword) {
    const hirer = await Hirer.findById(hirerId).select("+password");

    if (!hirer) {
      throw new AppError("Hirer not found", StatusCodes.NOT_FOUND);
    }

    const isMatch = await comparePassword(currentPassword, hirer.password);

    if (!isMatch) {
      throw new AppError(
        "Current password is incorrect",
        StatusCodes.BAD_REQUEST,
      );
    }

    hirer.password = await hashPassword(newPassword);
    await hirer.save();

    return { message: "Password changed successfully" };
  }

  static async updateProfile(hirerId, data) {
    const hirer = await Hirer.findById(hirerId);

    if (!hirer) {
      throw new AppError("Hirer not found", StatusCodes.NOT_FOUND);
    }

    if (data.name) hirer.name = data.name;
    if (data.madrashaName) hirer.madrashaName = data.madrashaName;
    if (data.professionalPosition)
      hirer.professionalPosition = data.professionalPosition;
    if (data.lang) hirer.lang = data.lang;

    await hirer.save();

    const hirerObj = hirer.toObject();
    delete hirerObj.password;

    return hirerObj;
  }
}

export default HirerAuthService;
