// server.js
import http from "http";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import redis from "./src/config/redis.js";
import chalk from "chalk";
import "dotenv/config";

const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    console.log(chalk.green("✅ MongoDB connected"));

    // Test Redis connection
    const result = await redis.ping();
    console.log(chalk.cyan("✅ Redis connected", result));

    server.listen(PORT, () => {
      console.log(
        chalk.green(`🕌 MadrashaJobs.bd Backend running on port ${PORT}`),
      );
      console.log(
        chalk.cyan(`Environment: ${process.env.NODE_ENV || "development"}`),
      );
      console.log(chalk.cyan(`Client URL: ${process.env.CLIENT_URL}`));
      console.log(chalk.cyan(`Dashboard URL: ${process.env.DASHBOARD_URL}`));
      console.log(chalk.yellow("Bismillahir Rahmanir Rahim"));
    });
  } catch (error) {
    console.error(chalk.red("Failed to start server:"), error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error(chalk.red("UNHANDLED REJECTION! 💥 Shutting down..."));
  console.error(chalk.red(err.name, err.message));
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error(chalk.red("UNCAUGHT EXCEPTION! 💥 Shutting down..."));
  console.error(chalk.red(err.name, err.message));
  process.exit(1);
});

startServer();
