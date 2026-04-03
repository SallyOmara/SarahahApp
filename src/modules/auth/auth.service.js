import { userModel } from "../../database/index.js";
import {
  BadRequestException,
  ConflictException,
  decodeRefreshToken,
  generateToken,
  NotFoundException,
} from "../../common/index.js";
import { ProviderEnums } from "../../common/index.js";
import {
  findById,
  findOne,
  findOneAndUpdate,
  insertOne,
} from "../../database/database.service.js";
import { compareHash, generateHash } from "../../common/index.js";
import { env } from "../../../config/index.js";
import {
  createRevokeKey,
  get,
  redis_delete,
  redis_incr,
  set,
  ttl,
} from "./../../database/redis/redis.service.js";
import { event } from "../../common/utilities/email/email.events.js";
import { sendEmail } from "../../common/utilities/email/sendEmail.js";
import { OAuth2Client } from "google-auth-library";

export const signup = async (data, file) => {
  let { userName, email, password, shareProfileName } = data;
  let existUser = await findOne({
    model: userModel,
    filter: { email },
  });
  if (existUser) {
    return ConflictException({ message: "User Already Exists" });
  }
  existUser = await get(`user:${email}`);
  if (existUser) {
    return ConflictException({ message: "User Already Exists" });
  }
  let image = "";
  if (file) {
    image = `${env.baseUrl}/${file.path}`;
  }
  let hashedPassword = await generateHash(password);
  let userData = await set({
    key: `user:${email}`,
    value: JSON.stringify({
      userName,
      email,
      password: hashedPassword,
      shareProfileName,
      image,
    }),
    ttl: 60 * 60 * 24,
  });
  event.emit("verifyEmail", {
    email,
    userName,
    subjectText: "Verify Your Account",
  });
  return userData;
};

export const signupGoogle = async (data) => {
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
    idToken: data.idToken,
    audience:
      "989177529079-sobvpec9un15hjif6kv7klv6vhrjsn0l.apps.googleusercontent.com",
  });
  const payload = ticket.getPayload();
  if (payload.email_verified) {
    let existUser = await findOne({
      model: userModel,
      filter: { email: payload.email },
    });
    if (!existUser) {
      let userData = await insertOne({
        model: userModel,
        data: {
          userName: payload.name,
          email: payload.email,
          image: payload.picture,
          provider: ProviderEnums.Google,
          isVerified: true,
        },
      });
      return userData;
    }
    return existUser;
  }
  throw BadRequestException({ message: "Email not verified by Google" });
};

export const verifyOtp = async ({ code, email }) => {
  let user = await get(`user:${email}`);
  if (!user) {
    throw NotFoundException({ message: "User not found" });
  }
  let redisCode = await get(`otp::${user._id}`);
  if (await compareHash(code, redisCode)) {
    user = await insertOne({
      model: userModel,
      data: {
        userName,
        email,
        password: hashedPassword,
        shareProfileName,
        image,
        isVerified: true,
      },
    });
    await redis_delete(`user:${email}`);
    await redis_delete(`otp::${email}`);
    return user;
  }
  throw BadRequestException({ message: "Invalid OTP" });
};

export const sendOtpAgain = async ({ email }) => {
  let user = await get(`user:${email}`);
  if (!user) {
    throw NotFoundException({ message: "User not found" });
  }
  event.emit("verifyEmail", {
    email,
    userName: user.userName,
    subjectText: "Resend OTP for Account Verification",
  });
  return "OTP sent again";
};

export const twoStepVerification = async (userId) => {
  let userData = await findById({ model: userModel, id: userId });
  if (!userData) {
    throw NotFoundException({ message: "User not found" });
  }
  event.emit("verifyEmail", {
    email: userData.email,
    userName: userData.userName,
    subjectText: "Two-Step Verification OTP",
  });
  return "OTP sent to email";
};

export const verifyTwoStepOtp = async (userId, code) => {
  let userData = await findById({ model: userModel, id: userId });
  if (!userData) {
    throw NotFoundException({ message: "User not found" });
  }
  let redisCode = await get(`otp::${userData._id}`);
  if (await compareHash(code, redisCode)) {
    await findOneAndUpdate({
      model: userModel,
      filter: { _id: userId },
      update: { twoStepVerification: true },
    });
    await redis_delete(`otp::${userData._id}`);
    return "Two-Step Verification Enabled";
  }
  throw BadRequestException({ message: "Invalid OTP" });
};

export const disableTwoStepVerification = async (userId) => {
  let userData = await findById({ model: userModel, id: userId });
  if (!userData) {
    throw NotFoundException({ message: "User not found" });
  }
  await findOneAndUpdate({
    model: userModel,
    filter: { _id: userId },
    update: { twoStepVerification: false },
  });
  return "Two-Step Verification Disabled";
};

export const login = async (data) => {
  let { email, password } = data;
  let isBanned = await get(`lockout:${email}`);
  if (isBanned) {
    throw BadRequestException({
      message: "Account is locked. Try again in 5 minutes.",
    });
  }
  let existUser = await findOne({
    model: userModel,
    filter: {
      email,
      provider: ProviderEnums.System,
    },
  });
  if (existUser) {
    let isMatched = await compareHash(password, existUser.password);
    if (isMatched) {
      if (!existUser.isVerified) {
        throw BadRequestException({ message: "Email not verified" });
      }
      await redis_delete(`attempts:${email}`);
      if (existUser.twoStepVerification) {
        event.emit("verifyEmail", {
          email,
          userName: existUser.userName,
          subjectText: "Two-Step Verification OTP",
        });
        return existUser;
      }
      let { accessToken, refreshToken } = generateToken(existUser);
      return { existUser, accessToken, refreshToken };
    }
    let attempts = await redis_incr(`attempts:${email}`);
    await ttl(`attempts:${email}`, 60 * 5);
    if (attempts >= 5) {
      await set({
        key: `lockout:${email}`,
        value: "true",
        ttl: 60 * 5,
      });
      await redis_delete(`attempts:${email}`);
      throw BadRequestException({
        message: "Too many attempts. Account is now locked for 5 minutes.",
      });
    }
    throw BadRequestException({
      message: "Invalid credentials.",
    });
  } else {
    throw NotFoundException({ message: "User Not Found" });
  }
};

export const loginConfirmation = async (data, code) => {
  let redisCode = await get(`otp::${data._id}`);
  if (await compareHash(code, redisCode)) {
    await redis_delete(`otp::${data._id}`);
    let { accessToken, refreshToken } = generateToken(data);
    return { data, accessToken, refreshToken };
  } else {
    throw BadRequestException({ message: "Invalid OTP" });
  }
};

export const getUserById = async (userId) => {
  let userData = await findById({ model: userModel, id: userId });
  if (!userData) {
    throw BadRequestException({ message: "User not found" });
  }
  return userData;
};

export const generateAccessToken = async (token) => {
  let accessToken = decodeRefreshToken(token);
  return accessToken;
};

export const logout = async (req) => {
  let redisKey = createRevokeKey(req);
  await set({
    key: redisKey,
    value: 1,
    ttl: req.decoded.iat + 30 * 60,
  });
};

export const forgotPassword = async (data) => {
  let { email } = data;
  let existUser = await findOne({
    model: userModel,
    filter: { email },
  });
  if (!existUser) {
    throw BadRequestException("Email doesn't exist");
  } else {
    let code = Math.ceil(Math.random() * 10000);
    code = code.toString().padEnd(4, 0);
    await set({
      key: `otp::${existUser._id}`,
      value: await generateHash(code),
      ttl: 60 * 5,
    });
    await sendEmail({
      to: existUser.email,
      subject: "Reset Password",
      html: `<h1>Reset Password</h1>
      <h4>OTP : ${code} </h4>`,
    });
  }
  return "OTP sent to email";
};

export const resetPassword = async (data) => {
  let { email, otp, password } = data;
  let existUser = await findOne({
    model: userModel,
    filter: { email },
  });
  if (!existUser) {
    throw BadRequestException("Email doesn't exist");
  }
  let hashOtp = await get(`otp::${existUser._id}`);
  if (await compareHash(otp, hashOtp)) {
    if (await compareHash(password, existUser.password)) {
      throw BadRequestException("Same password");
    } else {
      let hashedPassword = await generateHash(password);
      let updatePassword = await findOneAndUpdate({
        model: userModel,
        filter: { _id: existUser._id },
        update: { password: hashedPassword },
        options: { new: true },
      });
      if (updatePassword) {
        await redis_delete(`otp::${existUser._id}`);
        return updatePassword;
      } else {
        throw BadRequestException("Unable to reset password");
      }
    }
  } else {
    throw BadRequestException("Invalid OTP");
  }
};
