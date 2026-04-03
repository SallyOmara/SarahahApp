import joi from "joi";

export const signupSchema = joi.object({
  userName: joi.string().min(3).max(50).required(),
  email: joi.string().email().required(),
  age: joi.number().min(18).max(50).message({
    "number.min": "Age must be greater than 18.",
    "number.max": "Age must be less than 50.",
  }),
  password: joi
    .string()
    .pattern(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@%^&*-]).{8,}$/)
    .required(),
  gender: joi.string().optional(),
  shareProfileName: joi.string().required(),
  Image: joi.string().optional(),
});

export const loginSchema = joi.object({
  email: joi.string().email().required(),
  password: joi
    .string()
    .pattern(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@%^&*-]).{8,}$/)
    .required(),
});

export const fileSchema = joi.object({
  fieldname: joi.string().required(),
  originalname: joi.string().required(),
  encoding: joi.string().required(),
  mimetype: joi.string().required(),
  destination: joi.string().required(),
  filename: joi.string().required(),
  path: joi.string().required(),
  size: joi.number().required(),
});
