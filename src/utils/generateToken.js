// src/utils/generateToken.js
import jwt from "jsonwebtoken";

const generateAdminToken = (payload) => {
  const accessToken = jwt.sign(payload, process.env.JWT_ADMIN_SECRET, {
    expiresIn: process.env.JWT_ADMIN_EXPIRES_IN,
  });

  const refreshToken = jwt.sign(
    { ...payload, type: "refresh" },
    process.env.JWT_ADMIN_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_ADMIN_REFRESH_EXPIRES_IN,
    },
  );

  return { accessToken, refreshToken };
};

const generateHirerToken = (payload) => {
  const accessToken = jwt.sign(
    { ...payload, userType: "hirer", type: "access" },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN,
    },
  );

  const refreshToken = jwt.sign(
    { ...payload, userType: "hirer", type: "refresh" },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    },
  );

  return { accessToken, refreshToken };
};

const generateTeacherToken = (payload) => {
  const accessToken = jwt.sign(
    { ...payload, userType: "teacher", type: "access" },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN,
    },
  );

  const refreshToken = jwt.sign(
    { ...payload, userType: "teacher", type: "refresh" },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    },
  );

  return { accessToken, refreshToken };
};

const verifyAdminRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_ADMIN_REFRESH_SECRET);
};

const verifyUserRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

export {
  generateAdminToken,
  generateHirerToken,
  generateTeacherToken,
  verifyAdminRefreshToken,
  verifyUserRefreshToken,
};
