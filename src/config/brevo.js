import { ApiClient, TransactionalEmailsApi } from "@getbrevo/brevo";

const client = ApiClient.instance;
const apiKey = client.authentications["api-key"];
apiKey.apiKey = process.env.BREVO_API_KEY;

const transactionalEmailsApi = new TransactionalEmailsApi();

const senderConfig = {
  email: process.env.BREVO_SENDER_EMAIL,
  name: process.env.BREVO_SENDER_NAME,
};

export { transactionalEmailsApi, senderConfig };
