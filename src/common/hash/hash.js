import bcrypt from "bcrypt";
import { env } from "../../../config/index.js";

export const generateHash = async (plainText) => {
  const hashedPassword = await bcrypt.hash(plainText, +env.salt);
  return hashedPassword;
};

export const compareHash = async (plainText, hash) => {
  const isMatched = await bcrypt.compare(plainText, hash);
  return isMatched;
};
