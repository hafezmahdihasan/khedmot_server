import Redis from "ioredis";
import chalk from "chalk";

const redis = new Redis(process.env.REDIS_URL);

redis.on("connect", () => {
  console.log(chalk.cyan("Redis connected"));
});

redis.on("error", (err) => {
  console.error(chalk.red(`Redis connection error: ${err.message}`));
});

const cacheGet = async (key) => {
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(chalk.red(`Redis cacheGet error: ${error.message}`));
    return null;
  }
};

const cacheSet = async (key, data, ttlSeconds = 300) => {
  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(data));
  } catch (error) {
    console.error(chalk.red(`Redis cacheSet error: ${error.message}`));
  }
};

const cacheDel = async (key) => {
  try {
    await redis.del(key);
  } catch (error) {
    console.error(chalk.red(`Redis cacheDel error: ${error.message}`));
  }
};

const cacheDelPattern = async (pattern) => {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(keys);
    }
  } catch (error) {
    console.error(chalk.red(`Redis cacheDelPattern error: ${error.message}`));
  }
};

export { redis as default, cacheGet, cacheSet, cacheDel, cacheDelPattern };
