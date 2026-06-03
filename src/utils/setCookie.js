// src/utils/setCookie.js
const setCookie = (res, name, value, options = {}) => {
  const cookieOptions = {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...options,
  };
  res.cookie(name, value, cookieOptions);
};

// Set refresh token cookie only (HTTP-only, long-lived)
const setRefreshTokenCookie = (res, name, token) => {
  setCookie(res, name, token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
  });
};

// Clear refresh token cookie
const clearRefreshTokenCookie = (res, name) => {
  const cookieOptions = {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };

  res.clearCookie(name, cookieOptions);
};

// Clear all token cookies
const clearAllTokenCookies = (res, names) => {
  names.forEach((name) => {
    clearRefreshTokenCookie(res, name);
  });
};

export {
  setCookie,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
  clearAllTokenCookies,
};
export default setCookie;
