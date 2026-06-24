import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import redisClient from "../config/redis.js";

const createLimiter = (keyPrefix, options) => {
  return rateLimit({
    store: new RedisStore({
      sendCommand: (...args) => redisClient.call(...args),
      prefix: keyPrefix,
    }),
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
  });
};

const authLimiter = createLimiter("rl:auth:", {
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: "Too many auth requests, please try again later.",
  },
});

const forgotPasswordLimiter = createLimiter("rl:forgot:", {
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many password reset requests, please try again later.",
  },
});

const contactLimiter = createLimiter("rl:contact:", {
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many contact submissions, please try again later.",
  },
});

const analyticsLimiter = createLimiter("rl:analytics:", {
  windowMs: 60 * 1000,
  max: 60,
  message: {
    success: false,
    message: "Too many analytics requests, please try again later.",
  },
});

const generalLimiter = createLimiter("rl:general:", {
  windowMs: 15 * 60 * 1000,
  max: 2000,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

export {
  authLimiter,
  forgotPasswordLimiter,
  contactLimiter,
  analyticsLimiter,
  generalLimiter,
};
