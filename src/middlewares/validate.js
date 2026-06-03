import { StatusCodes } from "http-status-codes";

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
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
