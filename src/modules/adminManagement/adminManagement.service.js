import { StatusCodes } from "http-status-codes";
import dayjs from "dayjs";
import Admin from "../adminAuth/admin.model.js";
import AppError from "../../utils/AppError.js";
import { hashPassword } from "../../utils/hashPassword.js";
import {
  generateCryptoToken,
  hashToken,
} from "../../utils/generateCryptoToken.js";
import generateAdminPassword from "../../utils/generateAdminPassword.js";
import sendEmail from "../../utils/sendEmail.js";
import { adminWelcomeEmail } from "../../config/emailTemplates.js";

class AdminManagementService {
  static async createAdmin({ name, email, role, createdBy }) {
    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      throw new AppError("Email already registered", StatusCodes.CONFLICT);
    }

    const rawPassword = generateAdminPassword();
    const hashedPassword = await hashPassword(rawPassword);

    const rawMagicToken = generateCryptoToken();
    const hashedMagicToken = hashToken(rawMagicToken);

    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
      role,
      createdBy,
      magicToken: hashedMagicToken,
      magicTokenExpiry: dayjs().add(48, "hours").toDate(),
    });

    const magicLink = `${process.env.DASHBOARD_URL}/magic-login/${rawMagicToken}`;
    const { subject, html } = adminWelcomeEmail({
      name,
      email,
      password: rawPassword,
      role,
      magicLink,
    });

    await sendEmail({ to: email, subject, html });

    const adminObj = admin.toObject();
    delete adminObj.password;
    delete adminObj.magicToken;
    delete adminObj.magicTokenExpiry;
    delete adminObj.resetToken;
    delete adminObj.resetTokenExpiry;

    return adminObj;
  }

  static async listAdmins({ page, limit }) {
    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
    };

    const admins = await Admin.paginate(
      { role: { $ne: "Super_Admin" } },
      {
        ...options,
        select:
          "-password -magicToken -magicTokenExpiry -resetToken -resetTokenExpiry",
      },
    );

    return admins;
  }

  static async deactivateAdmin(id) {
    const admin = await Admin.findOne({
      _id: id,
      role: { $ne: "Super_Admin" },
    });

    if (!admin) {
      throw new AppError("Admin not found", StatusCodes.NOT_FOUND);
    }

    admin.isActive = false;
    await admin.save();

    return { message: "Admin deactivated successfully" };
  }

  static async deleteAdmin(id) {
    const admin = await Admin.findOneAndDelete({
      _id: id,
      role: { $ne: "Super_Admin" },
    });

    if (!admin) {
      throw new AppError("Admin not found", StatusCodes.NOT_FOUND);
    }

    return { message: "Admin deleted successfully" };
  }
}

export default AdminManagementService;
