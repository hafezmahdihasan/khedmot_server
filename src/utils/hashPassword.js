import bcrypt from "bcrypt";

const hashPassword = async (plain) => {
  return bcrypt.hash(plain, 12);
};

const comparePassword = async (plain, hashed) => {
  return bcrypt.compare(plain, hashed);
};

export { hashPassword, comparePassword };
