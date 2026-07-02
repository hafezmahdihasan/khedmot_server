import { StatusCodes } from "http-status-codes";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import verifyRecaptcha from "../utils/verifyRecaptcha.js";

const verifyRecaptchaMiddleware = asyncHandler(async (req, res, next) => {
  const { recaptchaToken } = req.body;

  if (!recaptchaToken) {
    return next(
      new AppError("reCAPTCHA token is required", StatusCodes.BAD_REQUEST),
    );
  }

  const result = await verifyRecaptcha(recaptchaToken);
  console.log(result);

  // v2 checkbox: only success matters (no score)
  // v3: success + score >= 0.5
  const isValidV2 = result.success && result.score === undefined;
  const isValidV3 = result.success && result.score >= 0.5;

  if (!isValidV2 && !isValidV3) {
    return next(
      new AppError("reCAPTCHA verification failed", StatusCodes.BAD_REQUEST),
    );
  }

  // Remove recaptchaToken from body before passing to controller
  delete req.body.recaptchaToken;

  next();
});

export { verifyRecaptchaMiddleware };
