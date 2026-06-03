import { StatusCodes } from "http-status-codes";
import xss from "xss";
import ContactMessage from "./contact.model.js";
import AppError from "../../utils/AppError.js";
import sendEmail from "../../utils/sendEmail.js";
import { contactMessageNotification } from "../../config/emailTemplates.js";

class ContactService {
  static sanitizeString(str) {
    return xss(str);
  }

  static async submitContact(data, ip) {
    const sanitizedData = {
      name: this.sanitizeString(data.name),
      email: this.sanitizeString(data.email),
      phone: data.phone ? this.sanitizeString(data.phone) : undefined,
      message: this.sanitizeString(data.message),
      ipAddress: ip,
    };

    const contactMessage = await ContactMessage.create(sanitizedData);

    const { subject, html } = contactMessageNotification({
      name: data.name,
      email: data.email,
      message: data.message,
      phone: data.phone,
    });

    await sendEmail({
      to: process.env.ADMIN_NOTIFY_EMAIL,
      subject,
      html,
    });

    return contactMessage;
  }

  static async getMessages({ page, limit }) {
    const options = {
      page,
      limit,
      sort: { createdAt: -1 },
    };

    const messages = await ContactMessage.paginate({}, options);

    return messages;
  }

  static async deleteMessage(id) {
    const message = await ContactMessage.findByIdAndDelete(id);

    if (!message) {
      throw new AppError("Message not found", StatusCodes.NOT_FOUND);
    }

    return { message: "Message deleted successfully" };
  }

  static async bulkDeleteMessages(ids) {
    const result = await ContactMessage.deleteMany({ _id: { $in: ids } });

    return { message: `${result.deletedCount} messages deleted successfully` };
  }
}

export default ContactService;
