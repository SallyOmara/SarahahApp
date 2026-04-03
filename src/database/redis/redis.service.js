import { client } from "./redis.js";

export const createRevokeKey = ({ userId, token }) => {
  return `revokeToken::${userId}::${token}`;
};

export const set = async ({ key, value, ttl }) => {
  if (typeof value == "object") {
    value = JSON.stringify(value);
  }
  return await client.set(key, value, { EX: ttl });
};

export const get = async (key) => {
  const value = await client.get(key);
  try {
    return JSON.parse(value);
  } catch (err) {
    return value;
  }
};

export const ttl = async (key) => {
  return await client.ttl(key);
};

export const redis_incr = async (key) => {
  return await client.incr(key);
};

export const exists = async (key) => {
  return await client.exists(key);
};

export const redis_delete = async (key) => {
  return await client.del(key);
};

export const flushAll = async () => {
  return await client.flushAll();
};

export const mget = async (...keys) => {
  return await client.mGet(keys);
};

export const keys = async (prefix) => {
  return await client.keys(`${prefix}*`);
};
