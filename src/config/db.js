import mongoose from "mongoose";
import chalk from "chalk";

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  };
}

export const connectDB = async () => {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI);
  }

  cached.conn = await cached.promise;

  console.log(chalk.green(`MongoDB connected: ${cached.conn.connection.host}`));

  return cached.conn;
};
