// scripts/seedSuperAdmin.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import chalk from "chalk";
import Admin from "../src/modules/adminAuth/admin.model.js";
import { hashPassword } from "../src/utils/hashPassword.js";

dotenv.config();

const seedSuperAdmin = async () => {
  try {
    console.log(chalk.cyan("Connecting to MongoDB..."));
    await mongoose.connect(process.env.MONGO_URI);
    console.log(chalk.green("MongoDB connected"));

    const existingSuperAdmin = await Admin.findOne({
      email: process.env.SUPER_ADMIN_EMAIL,
      role: "Super_Admin",
    });

    if (existingSuperAdmin) {
      console.log(chalk.yellow("Super Admin already exists"));
      console.log(chalk.yellow(`Email: ${existingSuperAdmin.email}`));
      console.log(chalk.yellow(`Name: ${existingSuperAdmin.name}`));
    } else {
      const hashedPassword = await hashPassword(
        process.env.SUPER_ADMIN_PASSWORD,
      );

      const superAdmin = await Admin.create({
        name: process.env.SUPER_ADMIN_NAME,
        email: process.env.SUPER_ADMIN_EMAIL,
        password: hashedPassword,
        role: "Super_Admin",
        isActive: true,
      });

      console.log(chalk.green("✅ Super Admin created successfully"));
      console.log(chalk.green(`Email: ${superAdmin.email}`));
      console.log(chalk.green(`Name: ${superAdmin.name}`));
      console.log(chalk.green(`Role: ${superAdmin.role}`));
      console.log(
        chalk.yellow("⚠️  Please change the default password immediately!"),
      );
      console.log(
        chalk.yellow(`Default Password: ${process.env.SUPER_ADMIN_PASSWORD}`),
      );
    }

    console.log(chalk.cyan("Disconnecting from MongoDB..."));
    await mongoose.disconnect();
    console.log(chalk.green("MongoDB disconnected"));
    console.log(chalk.green("Seed completed successfully"));
    process.exit(0);
  } catch (error) {
    console.error(chalk.red("Seed failed:"), error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedSuperAdmin();
