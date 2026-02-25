import Redis from "ioredis";

const redisUrl =
  process.env.REDIS_URL ??
  `redis://${process.env.REDIS_HOST ?? "redis"}:${process.env.REDIS_PORT ?? "6379"}`;

export const redis = new Redis(redisUrl);

redis.on("error", (err) => {
  // eslint-disable-next-line no-console
  console.error("Redis error in simulator:", err);
});
