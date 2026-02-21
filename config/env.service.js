import dotenv from "dotenv";

dotenv.config({ path: "./config/.env" });

const mongoURL = process.env.MONGO_URI;
const mood = process.env.MOOD;
const port = process.env.PORT;
const salt = process.env.SALT;
const userSignature = process.env.JWT_ACCESS_USER_SIGNATURE;
const adminSignature = process.env.JWT_ACCESS_ADMIN_SIGNATURE;
const userRefreshSignature = process.env.JWT_REFRESH_USER_SIGNATURE;
const adminRefreshSignature = process.env.JWT_REFRESH_ADMIN_SIGNATURE;

export const env = {
  port,
  mongoURL,
  mood,
  salt,
  userSignature,
  adminSignature,
  userRefreshSignature,
  adminRefreshSignature,
};
