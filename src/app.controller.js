import express from "express";
import { env } from "../config/index.js";
import { DBConnection } from "./database/index.js";
import { globalHandlingError } from "./common/index.js";
import authRouter from "./modules/auth/auth.controller.js";

export const bootstrap = async () => {
  const app = express();
  app.use(express.json());
  await DBConnection();
  app.use("/auth", authRouter);
  app.use("{*dummy}", (req, res) => res.status(404).json("Invalid route"));
  app.use(globalHandlingError);
  app.listen(env.port, () => {
    console.log(`Server is running on ${env.port}`);
  });
};
