import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { redis as redisClient } from "../config/redis.js";

const createLimiter = (options) => {
  return rateLimit({
    store: new RedisStore({
      sendCommand: (...args) => redisClient.call(...args),
    }),
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
  });
};

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

const forgotPasswordLimiter = createLimiter({
  windowMs: 60 * 60 * 1000, // 60 minutes
  max: 5,
  message: {
    success: false,
    message: "Too many password reset requests, please try again later.",
  },
});

const contactLimiter = createLimiter({
  windowMs: 60 * 60 * 1000, // 60 minutes
  max: 5,
  message: {
    success: false,
    message: "Too many contact submissions, please try again later.",
  },
});

const analyticsLimiter = createLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 60,
  message: {
    success: false,
    message: "Too many analytics requests, please try again later.",
  },
});

const generalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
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
