import jwt from "jsonwebtoken";
import { decodeToken } from "../index.js";
import { createRevokeKey, get } from "../../database/redis/redis.service.js";

export const auth = async (req, res, next) => {
  let { authorization } = req.headers;
  if (!authorization) {
    if (req.url == "/get-user-data") {
      return next();
    }
    return UnauthorizedException({ message: "Unauthorized" });
  }
  let [flag, token] = authorization.split(" ");
  switch (flag) {
    case "Basic":
      let data = Buffer.from(token, "base64").toString();
      let [email, password] = data.split(":");
      console.log(`Email : ${email}, Password : ${password}`);
      break;
    case "Bearer":
      let decoded = jwt.decode(token);
      let decodedData = decodeToken(token, decoded);
      let revoked = await get(
        createRevokeKey({ userId: decodedData.id, token }),
      );
      if (revoked) {
        throw new Error("Token Expired");
      }
      req.userId = decodedData.id;
      req.token = token;
      req.decoded = decodedData;
      next();
      break;
    default:
      break;
  }
};
