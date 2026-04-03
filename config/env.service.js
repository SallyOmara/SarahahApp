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
const baseUrl = process.env.BASE_URL;
const redisUri = process.env.REDIS_URI;
const SMTPuser = process.env.SMTP_USER;
const SMTPpass = process.env.SMTP_PASS;

export const env = {
  port,
  mongoURL,
  mood,
  salt,
  userSignature,
  adminSignature,
  userRefreshSignature,
  adminRefreshSignature,
  baseUrl,
  redisUri,
  SMTPuser,
  SMTPpass,
};
