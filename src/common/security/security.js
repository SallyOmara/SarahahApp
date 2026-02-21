import jwt from "jsonwebtoken";
import { env } from "../../../config/index.js";
import { UnauthorizedException } from "../utilities/response/error.response.js";

export const generateToken = (user) => {
  let signature = undefined;
  let audience = undefined;
  let refreshSignature = undefined;
  switch (user.role) {
    case "0":
      signature = env.adminSignature;
      refreshSignature = env.adminRefreshSignature;
      audience = "Admin";
      break;
    default:
      signature = env.userSignature;
      refreshSignature = env.userRefreshSignature;
      audience = "User";
      break;
  }
  let accessToken = jwt.sign({ id: user._id }, signature, {
    audience,
    expiresIn: "30m",
  });

  let refreshToken = jwt.sign({ id: user._id }, refreshSignature, {
    audience,
    expiresIn: "1y",
  });
  return { accessToken, refreshToken };
};

export const decodeToken = (token, decoded) => {
  let signature = undefined;
  switch (decoded.aud) {
    case "Admin":
      signature = env.adminSignature;
      break;
    default:
      signature = env.userSignature;
      break;
  }
  let decodedData = jwt.verify(token, signature);
  return decodedData;
};

export const decodeRefreshToken = (refreshToken) => {
  let decoded = jwt.decode(refreshToken);
  let signature = undefined;
  switch (decoded.aud) {
    case "Admin":
      signature = env.adminRefreshSignature;
      break;
    default:
      signature = env.userRefreshSignature;
      break;
  }
  let decodeData = jwt.verify(refreshToken, signature);
  if (!decodeData) {
    return UnauthorizedException({ message: "Unauthorized" });
  }
  switch (decodeData.aud) {
    case "Admin":
      signature = env.adminSignature;
      break;
    default:
      signature = env.userSignature;
      break;
  }
  let accessToken = jwt.sign({ id: decodeData._id }, signature, {
    audience: decodeData.aud,
    expiresIn: "30m",
  });
  return accessToken;
};
