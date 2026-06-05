import { brevo, senderConfig } from "../config/brevo.js";
import chalk from "chalk";

const sendEmail = async ({ to, subject, html }) => {
  try {
    const result = await brevo.transactionalEmails.sendTransacEmail({
      subject,
      htmlContent: html,
      sender: senderConfig,
      to: [{ email: to }],
    });
    console.log(
      chalk.green(`Email sent to ${to}, Message ID: ${result.messageId}`),
    );
  } catch (error) {
    console.error(chalk.red(`Email failed: ${error.message}`));
  }
};

export default sendEmail;
