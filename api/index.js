import { connectDB } from "../src/config/db.js";
import redis from "../src/config/redis.js";
import app from "../src/app.js";

await connectDB();

await redis.ping();

export default app;
