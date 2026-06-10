// test-email.js
import { brevo, senderConfig } from "./src/config/brevo.js";

try {
  const result = await brevo.transactionalEmails.sendTransacEmail({
    subject: "Test Email",
    htmlContent: "<h1>Test</h1><p>This is a test</p>",
    sender: senderConfig,
    to: [{ email: "ratemyleaderbd@gmail.com" }],
  });
  console.log("Success:", result.messageId);
} catch (error) {
  console.error("Error:", error.message);
  if (error.body) console.error("Body:", error.body);
}
