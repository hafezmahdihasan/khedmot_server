import chalk from "chalk";
import { transactionalEmailsApi, senderConfig } from "../config/brevo.js";

const sendEmail = async ({ to, subject, html }) => {
  try {
    const sendSmtpEmail = {
      sender: senderConfig,
      to: [{ email: to }],
      subject,
      htmlContent: html,
    };
    await transactionalEmailsApi.sendTransacEmail(sendSmtpEmail);
    console.log(chalk.green(`Email sent successfully to ${to}`));
  } catch (error) {
    console.error(chalk.red(`Failed to send email to ${to}:`), error.message);
    // Don't throw - email failure shouldn't crash the request
  }
};

export default sendEmail;
