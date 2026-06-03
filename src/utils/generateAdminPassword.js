import crypto from "crypto";

const generateAdminPassword = () => {
  return crypto.randomBytes(16).toString("hex");
};

export default generateAdminPassword;
