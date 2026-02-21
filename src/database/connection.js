import mongoose from "mongoose";
import { env } from "../../config/index.js";

export const DBConnection = async () => {
  await mongoose
    .connect(env.mongoURL)
    .then(() => {
      console.log("Database connected");
    })
    .catch((err) => {
      console.log(err);
    });
};
