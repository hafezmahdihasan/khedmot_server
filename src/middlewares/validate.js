import { StatusCodes } from "http-status-codes";
import { config } from "dotenv";
config();
const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      if (process.env.NODE_ENV === "development") {
        console.error("Validation error:", result.error);
      }
      const errors = result.error.flatten().fieldErrors;
      return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
        success: false,
        errors,
      });
    }

    req.body = result.data;
    next();
  };
};

export { validate };
