const setCookie = (res, name, value, options = {}) => {
  const cookieOptions = {
    httpOnly: true,
    sameSite: "strict",
    secure: true,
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
  res.clearCookie(name, {
    httpOnly: true,
    sameSite: "strict",
    secure: true,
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
