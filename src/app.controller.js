import express from "express";
import { env } from "../config/index.js";
import { DBConnection } from "./database/index.js";
import { globalHandlingError } from "./common/index.js";
import authRouter from "./modules/auth/auth.controller.js";
import userRouter from "./modules/user/user.controller.js";
import messageRouter from "./modules/message/message.controller.js";
import { client, connectRedis } from "./database/redis/redis.js";
import cors from "cors";

export const bootstrap = async () => {
  const app = express();
  app.use(cors());
  app.use(express.json());
  await DBConnection();
  await connectRedis();

  app.use("/upload", express.static("upload"));
  app.use("/auth", authRouter);
  app.use("/user", userRouter);
  app.use("/msg", messageRouter);
  app.use("{*dummy}", (req, res) => res.status(404).json("Invalid route"));
  app.use(globalHandlingError);
  app.listen(env.port, () => {
    console.log(`Server is running on ${env.port}`);
  });
};
