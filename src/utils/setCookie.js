const setCookie = (res, name, value, options = {}) => {
  const isProduction = process.env.NODE_ENV === "production";

  const cookieOptions = {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction ? true : false,
    path: "/",
    ...options,
  };

  res.cookie(name, value, cookieOptions);
};

const setRefreshTokenCookie = (res, name, token) => {
  setCookie(res, name, token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
  });
};

const clearRefreshTokenCookie = (res, name) => {
  const isProduction = process.env.NODE_ENV === "production";

  // CRITICAL: clearCookie options must EXACTLY match the options used when setting
  // the cookie — otherwise the browser won't clear it
  res.clearCookie(name, {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction ? true : false,
    path: "/",
  });
};

const clearAllTokenCookies = (res, names) => {
  names.forEach((name) => clearRefreshTokenCookie(res, name));
};

export {
  setCookie,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
  clearAllTokenCookies,
};
export default setCookie;
