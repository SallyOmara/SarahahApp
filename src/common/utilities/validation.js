import { BadRequestException } from "./response/error.response.js";

export const validation = (schema) => {
  return (req, res, next) => {
    const { value, error } = schema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      return next(
        BadRequestException({
          message: "Validation Error",
          extra: error,
        }),
      );
    }
    req.body = value;
    next();
  };
};
