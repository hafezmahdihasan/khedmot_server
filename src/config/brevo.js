import { BrevoClient } from "@getbrevo/brevo";
import dotenv from "dotenv";

dotenv.config();
const brevo = new BrevoClient({ apiKey: process.env.BREVO_API_KEY });

const senderConfig = {
  email: process.env.BREVO_SENDER_EMAIL,
  name: process.env.BREVO_SENDER_NAME,
};

export { brevo, senderConfig };
