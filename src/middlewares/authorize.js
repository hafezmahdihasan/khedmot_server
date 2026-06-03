import { StatusCodes } from "http-status-codes";
import AppError from "../utils/AppError.js";
import dayjs from "dayjs";

const authorizeAdmin = (...roles) => {
  return (req, res, next) => {
    if (!req.admin) {
      return next(new AppError("Not authorized", StatusCodes.UNAUTHORIZED));
    }

    if (!roles.includes(req.admin.role)) {
      return next(
        new AppError(
          `Role ${req.admin.role} is not authorized to access this route`,
          StatusCodes.FORBIDDEN,
        ),
      );
    }

    next();
  };
};

const requireSubscription = (req, res, next) => {
  if (!req.teacher) {
    return next(new AppError("Not authorized", StatusCodes.UNAUTHORIZED));
  }

  if (!req.teacher.isAccepted) {
    return next(
      new AppError(
        "Your account is not yet approved by admin",
        StatusCodes.FORBIDDEN,
      ),
    );
  }

  if (
    !req.teacher.subscriptionEnd ||
    dayjs().isAfter(dayjs(req.teacher.subscriptionEnd))
  ) {
    return next(
      new AppError(
        "Your subscription has expired",
        StatusCodes.FORBIDDEN,
        "subscription_expired",
      ),
    );
  }

  next();
};

export { authorizeAdmin, requireSubscription };
