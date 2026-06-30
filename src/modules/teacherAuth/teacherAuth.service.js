import { StatusCodes } from "http-status-codes";
import dayjs from "dayjs";
import Teacher from "./teacher.model.js";
import AppError from "../../utils/AppError.js";
import { hashPassword, comparePassword } from "../../utils/hashPassword.js";
import {
  generateCryptoToken,
  hashToken,
} from "../../utils/generateCryptoToken.js";
import sendEmail from "../../utils/sendEmail.js";
import { teacherPasswordResetEmail } from "../../config/emailTemplates.js";

class TeacherAuthService {
  static async register(data) {
    const existingTeacher = await Teacher.findOne({ email: data.email });

    if (existingTeacher) {
      throw new AppError("Email already registered", StatusCodes.CONFLICT);
    }

    const hashedPassword = await hashPassword(data.password);

    const teacher = await Teacher.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      phone: data.phone,
      educationQualification: data.educationQualification,
      institution: data.institution,
      mobileWallet: {
        type: data.mobileWalletType,
        number: data.mobileWalletNumber,
        trxId: data.trxId,
      },
      isAccepted: false,
      lang: data.lang || "bn",
    });

    const teacherObj = teacher.toObject();
    delete teacherObj.password;

    return teacherObj;
  }

  static async login(email, password) {
    const teacher = await Teacher.findOne({ email }).select("+password");

    if (!teacher) {
      throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);
    }

    if (!teacher.isActive) {
      throw new AppError(
        "Your account has been deactivated",
        StatusCodes.FORBIDDEN,
      );
    }

    if (!teacher.isAccepted) {
      throw new AppError(
        "Your account is pending admin approval",
        StatusCodes.FORBIDDEN,
      );
    }

    const isMatch = await comparePassword(password, teacher.password);

    if (!isMatch) {
      throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);
    }

    return teacher;
  }

  static async sendForgotPasswordEmail(email) {
    const teacher = await Teacher.findOne({ email });

    if (!teacher) {
      throw new AppError(
        "No account found with this email",
        StatusCodes.NOT_FOUND,
      );
    }

    const rawToken = generateCryptoToken();
    const hashedToken = hashToken(rawToken);

    teacher.resetToken = hashedToken;
    teacher.resetTokenExpiry = dayjs()
      .add(parseInt(process.env.RESET_TOKEN_EXPIRES_MIN), "minute")
      .toDate();
    await teacher.save();
    const resetLink = `${process.env.CLIENT_URL}/auth/reset-password/${rawToken}?type=teacher`;
    const { subject, html } = teacherPasswordResetEmail({
      name: teacher.name,
      resetLink,
    });

    await sendEmail({ to: teacher.email, subject, html });

    return { message: "Password reset link sent to your email" };
  }

  static async resetPassword(token, newPassword) {
    const hashedToken = hashToken(token);

    const teacher = await Teacher.findOne({
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: dayjs().toDate() },
    });

    if (!teacher) {
      throw new AppError(
        "Invalid or expired reset token",
        StatusCodes.BAD_REQUEST,
      );
    }

    teacher.password = await hashPassword(newPassword);
    teacher.resetToken = null;
    teacher.resetTokenExpiry = null;
    await teacher.save();

    return { message: "Password reset successfully" };
  }

  static async verifyMagicToken(token) {
    const hashedToken = hashToken(token);

    const teacher = await Teacher.findOne({
      magicToken: hashedToken,
      magicTokenExpiry: { $gt: dayjs().toDate() },
    });

    if (!teacher) {
      throw new AppError(
        "Invalid or expired magic token",
        StatusCodes.BAD_REQUEST,
      );
    }

    teacher.magicToken = null;
    teacher.magicTokenExpiry = null;
    await teacher.save();

    return teacher;
  }

  static async changePassword(teacherId, currentPassword, newPassword) {
    const teacher = await Teacher.findById(teacherId).select("+password");

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    const isMatch = await comparePassword(currentPassword, teacher.password);

    if (!isMatch) {
      throw new AppError(
        "Current password is incorrect",
        StatusCodes.BAD_REQUEST,
      );
    }

    teacher.password = await hashPassword(newPassword);
    await teacher.save();

    return { message: "Password changed successfully" };
  }

  static async updateProfile(teacherId, data) {
    const teacher = await Teacher.findById(teacherId);

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    if (data.name) teacher.name = data.name;
    if (data.phone) teacher.phone = data.phone;
    if (data.educationQualification)
      teacher.educationQualification = data.educationQualification;
    if (data.institution) teacher.institution = data.institution;
    if (data.lang) teacher.lang = data.lang;

    await teacher.save();

    const teacherObj = teacher.toObject();
    delete teacherObj.password;

    return teacherObj;
  }

  static async getFavourites(teacherId) {
    const teacher = await Teacher.findById(teacherId).populate("favouriteJobs");

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    return teacher.favouriteJobs;
  }

  static async addFavourite(teacherId, jobId) {
    const teacher = await Teacher.findById(teacherId);

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    if (teacher.favouriteJobs.includes(jobId)) {
      throw new AppError("Job already in favourites", StatusCodes.CONFLICT);
    }

    teacher.favouriteJobs.push(jobId);
    await teacher.save();

    return teacher.favouriteJobs;
  }

  static async removeFavourite(teacherId, jobId) {
    const teacher = await Teacher.findById(teacherId);

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    teacher.favouriteJobs = teacher.favouriteJobs.filter(
      (id) => id.toString() !== jobId.toString(),
    );
    await teacher.save();

    return teacher.favouriteJobs;
  }

  static async getPublicTeachers({ page, limit }) {
    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      select: "name educationQualification institution createdAt",
    };

    const teachers = await Teacher.paginate(
      { isAccepted: true, isActive: true },
      options,
    );

    return teachers;
  }

  static async getPublicTeacher(id) {
    const teacher = await Teacher.findOne({
      _id: id,
      isAccepted: true,
      isActive: true,
    }).select("name educationQualification institution createdAt");

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    return teacher;
  }
}

export default TeacherAuthService;
