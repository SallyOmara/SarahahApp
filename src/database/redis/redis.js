import { createClient } from "redis";
import { env } from "../../../config/env.service.js";

export const client = createClient({
  url: env.redisUri,
});

client.on("error", function (err) {
  throw err;
});

export const connectRedis = async () => {
  try {
    await client.connect();
    console.log("Redis connected");
  } catch (err) {
    console.log("Redis connection error", err);
  }
};
