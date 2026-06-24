const setCookie = (res, name, value, options = {}) => {
  const isProduction = process.env.NODE_ENV === "production";

  const cookieOptions = {
    httpOnly: true,
    sameSite: isProduction ? "none" : "strict",
    secure: isProduction, // Must be true when sameSite is 'none'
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

  res.clearCookie(name, {
    httpOnly: true,
    sameSite: isProduction ? "none" : "strict",
    secure: isProduction,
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
