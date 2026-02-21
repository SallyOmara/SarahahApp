import { userModel } from "../../database/index.js";
import jwt from "jsonwebtoken";
import {
  ConflictException,
  decodeRefreshToken,
  decodeToken,
  generateToken,
  NotFoundException,
} from "../../common/index.js";
import { ProviderEnums } from "../../common/index.js";
import {
  findById,
  findOne,
  insertOne,
} from "../../database/database.service.js";
import { compareHash, generateHash } from "../../common/index.js";
import { env } from "../../../config/index.js";

export const signup = async (data) => {
  let { userName, email, password } = data;
  let existUser = await findOne({
    model: userModel,
    filter: {
      email,
      password,
      provider: ProviderEnums.System,
    },
  });
  if (existUser) {
    return ConflictException({ message: "User Already Exists" });
  }
  let hashedPassword = await generateHash(password);
  let userData = await insertOne({
    model: userModel,
    data: {
      userName,
      email,
      password: hashedPassword,
    },
  });
  return userData;
};

export const login = async (data) => {
  let { email, password } = data;
  let existUser = await findOne({
    model: userModel,
    filter: {
      email,
      provider: ProviderEnums.System,
    },
  });
  console.log(existUser);
  if (existUser) {
    let isMatched = await compareHash(password, existUser.password);
    if (isMatched) {
      let { accessToken, refreshToken } = generateToken(existUser);
      console.log(accessToken, refreshToken);
      return { existUser, accessToken, refreshToken };
    }
    return NotFoundException({ message: "User Not Found" });
  }
};

export const getUserById = async (userId) => {
  let userData = await findById({ model: userModel, id: userId });
  return userData;
};

export const generateAccessToke = async (token) => {
  let decodedData = decodeRefreshToken(token);
  let signature = undefined;
  switch (decodedData.aud) {
    case "Admin":
      signature = env.adminSignature;
      break;
    default:
      signature = env.userSignature;
      break;
  }
  let accessToken = jwt.sign({ id: decodedData.id }, signature, {
    audience: decodedData.aud,
    expiresIn: "30m",
  });
  return accessToken;
};
