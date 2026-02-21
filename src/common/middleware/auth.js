import jwt from "jsonwebtoken";
import { env } from "../../../config/index.js";
import { decodeToken, NotFoundException } from "../index.js";

export const auth = (req, res, next) => {
  let { authorization } = req.headers;
  if (!authorization) {
    return UnauthorizedException({ message: "Unauthorized" });
  }
  let decoded = jwt.decode(authorization);
  let decodedData = decodeToken(authorization, decoded);
  req.userId = decodedData.id;
  next();
};
