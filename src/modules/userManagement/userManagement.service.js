import { StatusCodes } from "http-status-codes";
import dayjs from "dayjs";
import Hirer from "../hirerAuth/hirer.model.js";
import Teacher from "../teacherAuth/teacher.model.js";
import AppError from "../../utils/AppError.js";
import sendEmail from "../../utils/sendEmail.js";
import { teacherAccountAcceptedEmail } from "../../config/emailTemplates.js";

class UserManagementService {
  static async listHirers({ page, limit }) {
    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      select:
        "-password -magicToken -magicTokenExpiry -resetToken -resetTokenExpiry",
    };

    const hirers = await Hirer.paginate({}, options);

    return hirers;
  }

  static async getHirer(id) {
    const hirer = await Hirer.findById(id).select(
      "-password -magicToken -magicTokenExpiry -resetToken -resetTokenExpiry",
    );

    if (!hirer) {
      throw new AppError("Hirer not found", StatusCodes.NOT_FOUND);
    }

    return hirer;
  }

  static async deleteHirer(id) {
    const hirer = await Hirer.findByIdAndDelete(id);

    if (!hirer) {
      throw new AppError("Hirer not found", StatusCodes.NOT_FOUND);
    }

    return { message: "Hirer deleted successfully" };
  }

  static async listTeachers({ page, limit, status }) {
    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
      select:
        "-password -magicToken -magicTokenExpiry -resetToken -resetTokenExpiry",
      populate: "acceptedBy",
    };

    const query = {};
    if (status === "accepted") {
      query.isAccepted = true;
    } else if (status === "pending") {
      query.isAccepted = false;
    }

    const teachers = await Teacher.paginate(query, options);

    return teachers;
  }

  static async getTeacher(id) {
    const teacher = await Teacher.findById(id)
      .select(
        "-password -magicToken -magicTokenExpiry -resetToken -resetTokenExpiry",
      )
      .populate("acceptedBy", "name email")
      .populate("subscriptionHistory.addedBy", "name email");

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    return teacher;
  }

  static async acceptTeacher(id, subscriptionDays, adminId) {
    const teacher = await Teacher.findById(id);

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    if (teacher.isAccepted) {
      throw new AppError("Teacher is already accepted", StatusCodes.CONFLICT);
    }

    const now = dayjs().toDate();
    const subscriptionEnd = dayjs().add(subscriptionDays, "day").toDate();

    teacher.isAccepted = true;
    teacher.acceptedBy = adminId;
    teacher.acceptedAt = now;
    teacher.subscriptionStart = now;
    teacher.subscriptionEnd = subscriptionEnd;

    teacher.subscriptionHistory.push({
      days: subscriptionDays,
      addedBy: adminId,
      addedAt: now,
      previousEnd: now,
      newEnd: subscriptionEnd,
    });

    await teacher.save();

    const { subject, html } = teacherAccountAcceptedEmail({
      name: teacher.name,
      subscriptionEnd,
    });

    await sendEmail({ to: teacher.email, subject, html });

    return { message: "Teacher accepted successfully", subscriptionEnd };
  }

  static async updateSubscription(id, addDays, adminId) {
    const teacher = await Teacher.findById(id);

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    if (!teacher.isAccepted) {
      throw new AppError(
        "Teacher is not yet accepted",
        StatusCodes.BAD_REQUEST,
      );
    }

    const previousEnd = teacher.subscriptionEnd || dayjs().toDate();
    const newEnd = dayjs(previousEnd).add(addDays, "day").toDate();

    teacher.subscriptionEnd = newEnd;

    teacher.subscriptionHistory.push({
      days: addDays,
      addedBy: adminId,
      addedAt: dayjs().toDate(),
      previousEnd,
      newEnd,
    });

    await teacher.save();

    return {
      message: "Subscription updated successfully",
      subscriptionEnd: newEnd,
    };
  }

  static async deleteTeacher(id) {
    const teacher = await Teacher.findByIdAndDelete(id);

    if (!teacher) {
      throw new AppError("Teacher not found", StatusCodes.NOT_FOUND);
    }

    return { message: "Teacher deleted successfully" };
  }

  static async searchTeachers(q) {
    const searchRegex = new RegExp(q, "i");

    const teachers = await Teacher.find({
      $or: [
        { phone: searchRegex },
        { email: searchRegex },
        { "mobileWallet.trxId": searchRegex },
      ],
    }).select(
      "-password -magicToken -magicTokenExpiry -resetToken -resetTokenExpiry",
    );

    return teachers;
  }
}

export default UserManagementService;
