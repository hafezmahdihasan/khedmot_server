import mongoose from "mongoose";
import dotenv from "dotenv";
import chalk from "chalk";
import JobPost from "../src/modules/jobPost/jobPost.model.js";

dotenv.config();

// ============================================================
// 🌟 DATA VALIDATION & PREPROCESSING UTILITIES
// ============================================================
const jobDatas = [];
/**
 * Validates and sanitizes job data before insertion
 */
const validateAndSanitizeJobData = (jobs) => {
  const errors = [];
  const warnings = [];
  const sanitized = jobs.map((job, index) => {
    const clean = { ...job };

    // Ensure required fields
    if (!clean.madrashaName || clean.madrashaName.trim() === "") {
      warnings.push(`Job #${index + 1}: Missing madrashaName, set to default`);
      clean.madrashaName = "নাম প্রদান করা হয়নি";
    }

    if (!clean.contactPhone || clean.contactPhone.trim() === "") {
      errors.push(`Job #${index + 1}: Missing contactPhone - REQUIRED`);
      clean.contactPhone = "00000000000";
    }

    if (!clean.positionWanted || clean.positionWanted.trim() === "") {
      errors.push(`Job #${index + 1}: Missing positionWanted - REQUIRED`);
      clean.positionWanted = "অনির্ধারিত পদ";
    }

    if (!clean.educationRequired || clean.educationRequired.trim() === "") {
      warnings.push(
        `Job #${index + 1}: Missing educationRequired, set to default`,
      );
      clean.educationRequired = "উল্লেখ নেই";
    }

    if (!clean.jobDetails || clean.jobDetails.trim() === "") {
      warnings.push(
        `Job #${index + 1}: Missing jobDetails, using title as fallback`,
      );
      clean.jobDetails = clean.madrashaName || "বিস্তারিত উল্লেখ নেই";
    }

    // Ensure location structure
    if (!clean.location || !clean.location.district) {
      warnings.push(`Job #${index + 1}: Missing district, set to 'অজানা'`);
      clean.location = {
        area: clean.location?.area || "",
        thana: clean.location?.thana || "",
        district: "অজানা",
      };
    }

    // Ensure teacherGender is valid enum
    const validGenders = ["male", "female", "any"];
    if (!validGenders.includes(clean.teacherGender)) {
      warnings.push(
        `Job #${index + 1}: Invalid gender '${clean.teacherGender}', set to 'male'`,
      );
      clean.teacherGender = "male";
    }

    // Ensure hiringCount is valid number
    if (
      !clean.hiringCount ||
      isNaN(clean.hiringCount) ||
      clean.hiringCount < 1
    ) {
      warnings.push(`Job #${index + 1}: Invalid hiringCount, set to 1`);
      clean.hiringCount = 1;
    }

    // Ensure image fields
    if (!clean.image?.url) {
      clean.image = {
        url: "https://ik.imagekit.io/pffga3ffd/khidmat_app_images/DailyKhidmatHiringBanner.jpg",
        fileId: "6a39848b5c7cd75eb8f1f9c1",
      };
    }

    // Set default fields
    clean.status = clean.status || "pending";
    clean.approvedBy = clean.approvedBy || null;
    clean.approvedAt = clean.approvedAt || null;
    clean.reports = clean.reports || [];
    clean.isDeleted = clean.isDeleted || false;

    // Normalize contactPhone format (remove dashes for consistency)
    clean.contactPhone = clean.contactPhone.replace(/[-–—\s]/g, "");

    return clean;
  });

  return { sanitized, errors, warnings };
};

/**
 * Generates statistics from job data for analytics
 */
const generateJobStats = (jobs) => {
  const stats = {
    total: jobs.length,
    byGender: { male: 0, female: 0, any: 0 },
    byStatus: { pending: 0, approved: 0, rejected: 0, expired: 0 },
    byDistrict: {},
    byPosition: {},
    salaryRange: { min: null, max: null, negotiable: 0 },
    totalHiringPositions: 0,
  };

  jobs.forEach((job) => {
    // Gender
    stats.byGender[job.teacherGender] =
      (stats.byGender[job.teacherGender] || 0) + 1;

    // Status
    stats.byStatus[job.status] = (stats.byStatus[job.status] || 0) + 1;

    // District
    const district = job.location?.district || "অজানা";
    stats.byDistrict[district] = (stats.byDistrict[district] || 0) + 1;

    // Position
    stats.byPosition[job.positionWanted] =
      (stats.byPosition[job.positionWanted] || 0) + 1;

    // Salary
    const salaryNum = parseInt(job.salary?.replace(/[^\d]/g, ""));
    if (!isNaN(salaryNum)) {
      if (stats.salaryRange.min === null || salaryNum < stats.salaryRange.min)
        stats.salaryRange.min = salaryNum;
      if (stats.salaryRange.max === null || salaryNum > stats.salaryRange.max)
        stats.salaryRange.max = salaryNum;
    } else {
      stats.salaryRange.negotiable++;
    }

    // Hiring count
    stats.totalHiringPositions += job.hiringCount || 0;
  });

  return stats;
};

/**
 * Checks for duplicate entries before insertion
 */
const findDuplicates = (jobs) => {
  const seen = new Map();
  const duplicates = [];

  jobs.forEach((job, index) => {
    const key = `${job.contactPhone}-${job.positionWanted}-${job.location?.district}`;
    if (seen.has(key)) {
      duplicates.push({
        key,
        originalIndex: seen.get(key),
        duplicateIndex: index,
        phone: job.contactPhone,
        position: job.positionWanted,
      });
    } else {
      seen.set(key, index);
    }
  });

  return duplicates;
};

// ============================================================
// 🌈 ANIMATED CONSOLE UTILITIES
// ============================================================

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const frames = {
  spinner: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
  rocket: ["🚀", "🛸", "✈️", "🛩️", "🚁", "🛰️"],
  party: ["🎉", "🎊", "✨", "🌟", "💫", "⭐", "🔥", "💥"],
  database: ["🗄️", "💾", "📀", "💿", "🖥️", "⚡"],
  success: ["✅", "✔️", "🎯", "🏆", "💎", "🔮"],
};

let spinnerIndex = 0;
let animationInterval = null;

const startSpinner = (message, color = "cyan") => {
  spinnerIndex = 0;
  process.stdout.write("\n");
  return setInterval(() => {
    process.stdout.write(
      `\r  ${chalk[color](frames.spinner[spinnerIndex])} ${chalk[color](message)} `,
    );
    spinnerIndex = (spinnerIndex + 1) % frames.spinner.length;
  }, 80);
};

const stopSpinner = (interval) => {
  if (interval) clearInterval(interval);
  process.stdout.write("\r");
};

const rainbowText = (text) => {
  const colors = ["red", "yellow", "green", "cyan", "blue", "magenta"];
  return text
    .split("")
    .map((char, i) => chalk[colors[i % colors.length]](char))
    .join("");
};

const boxedMessage = (message, type = "info") => {
  const styles = {
    info: { border: chalk.cyan, text: chalk.white },
    success: { border: chalk.green, text: chalk.greenBright },
    warning: { border: chalk.yellow, text: chalk.yellowBright },
    error: { border: chalk.red, text: chalk.redBright },
  };

  const style = styles[type] || styles.info;
  const width = Math.max(message.length + 4, 50);
  const border = style.border("═".repeat(width));
  const padding = style.border("║");

  console.log(style.border(`\n  ╔${border}╗`));
  console.log(`  ${padding}  ${style.text(message)}  ${padding}`);
  console.log(style.border(`  ╚${border}╝\n`));
};

const progressBar = async (message, duration = 1000, steps = 20) => {
  const stepTime = duration / steps;
  process.stdout.write(`\n  ${chalk.cyan(message)}\n  `);

  for (let i = 0; i <= steps; i++) {
    const filled = "█".repeat(i);
    const empty = "░".repeat(steps - i);
    const percent = Math.round((i / steps) * 100);
    process.stdout.write(
      `\r  [${chalk.green(filled)}${chalk.gray(empty)}] ${chalk.yellow(`${percent}%`)}`,
    );
    await sleep(stepTime);
  }
  process.stdout.write("\n\n");
};

const animatedTitle = async () => {
  const title = `
  ╔══════════════════════════════════════════════════════════════╗
  ║                                                              ║
  ║   ██╗  █████╗ ██████╗     ███████╗███████╗███████╗██████╗   ║
  ║   ██║ ██╔══██╗██╔══██╗    ██╔════╝██╔════╝██╔════╝██╔══██╗  ║
  ║   ██║ ██║  ██║██████╔╝    ███████╗█████╗  █████╗  ██║  ██║  ║
  ║   ██║ ██║  ██║██╔══██╗    ╚════██║██╔══╝  ██╔══╝  ██║  ██║  ║
  ║   ██║ ╚█████╔╝██████╔╝    ███████║███████╗███████╗██████╔╝  ║
  ║   ╚═╝  ╚════╝ ╚═════╝     ╚══════╝╚══════╝╚══════╝╚═════╝   ║
  ║                                                              ║
  ║         🗄️  MongoDB Bulk Job Data Seeder v2.0  ⚡            ║
  ║            Crafted with ❤️  for Khidmat App                  ║
  ╚══════════════════════════════════════════════════════════════╝
  `;

  const lines = title.split("\n");
  for (const line of lines) {
    console.log(chalk.cyan(line));
    await sleep(30);
  }
  await sleep(500);
};

const celebrationAnimation = async () => {
  const messages = [
    "🎊 SEEDING COMPLETE! 🎊",
    "✨ All jobs inserted successfully! ✨",
    "🌟 Database is ready to rock! 🌟",
  ];

  for (const msg of messages) {
    console.log(`\n  ${rainbowText(msg)}`);
    await sleep(400);
  }
  console.log("\n");
};

// ============================================================
// 🚀 MAIN SEED FUNCTION
// ============================================================

const seedBulkJobData = async () => {
  let spinner;

  try {
    // Clear console for clean start
    console.clear();
    await animatedTitle();

    // ========== PHASE 1: PRE-FLIGHT CHECKS ==========
    boxedMessage("🔍 PHASE 1: Pre-flight Checks & Data Validation", "info");

    spinner = startSpinner("Validating environment variables...", "yellow");
    await sleep(800);
    stopSpinner(spinner);

    if (!process.env.MONGO_URI) {
      throw new Error(
        "❌ MONGO_URI is not defined in environment variables! Please check your .env file.",
      );
    }
    console.log(
      `  ${chalk.green("✅")} MONGO_URI: ${chalk.gray(process.env.MONGO_URI.substring(0, 30))}...`,
    );

    spinner = startSpinner("Validating and sanitizing job data...", "yellow");
    await sleep(1000);
    const { sanitized, errors, warnings } =
      validateAndSanitizeJobData(jobDatas);
    stopSpinner(spinner);

    if (errors.length > 0) {
      console.log(
        `  ${chalk.red("❌")} Found ${chalk.red(errors.length)} validation error(s):`,
      );
      errors.forEach((err) => console.log(`     ${chalk.red("•")} ${err}`));
      throw new Error("Data validation failed. Please fix the errors above.");
    }

    if (warnings.length > 0) {
      console.log(
        `  ${chalk.yellow("⚠️")} Found ${chalk.yellow(warnings.length)} warning(s):`,
      );
      warnings.forEach((warn) =>
        console.log(`     ${chalk.yellow("•")} ${warn}`),
      );
    } else {
      console.log(`  ${chalk.green("✅")} All data validated successfully!`);
    }

    // Check for duplicates
    spinner = startSpinner("Checking for duplicate entries...", "yellow");
    await sleep(600);
    const duplicates = findDuplicates(sanitized);
    stopSpinner(spinner);

    if (duplicates.length > 0) {
      console.log(
        `  ${chalk.yellow("⚠️")} Found ${chalk.yellow(duplicates.length)} potential duplicate(s):`,
      );
      duplicates.forEach((dup) =>
        console.log(
          `     ${chalk.yellow("•")} Phone: ${dup.phone}, Position: ${dup.position} (Jobs #${dup.originalIndex + 1} & #${dup.duplicateIndex + 1})`,
        ),
      );
    } else {
      console.log(`  ${chalk.green("✅")} No duplicates found!`);
    }

    // Generate pre-insertion stats
    const stats = generateJobStats(sanitized);
    console.log(`\n  ${chalk.cyan("📊 Pre-insertion Statistics:")}`);
    console.log(
      `     ${chalk.white("• Total jobs to insert:")} ${chalk.yellow(stats.total)}`,
    );
    console.log(
      `     ${chalk.white("• Male positions:")} ${chalk.blue(stats.byGender.male)}`,
    );
    console.log(
      `     ${chalk.white("• Female positions:")} ${chalk.magenta(stats.byGender.female)}`,
    );
    console.log(
      `     ${chalk.white("• Total hiring positions:")} ${chalk.yellow(stats.totalHiringPositions)}`,
    );
    console.log(
      `     ${chalk.white("• Districts covered:")} ${chalk.yellow(Object.keys(stats.byDistrict).length)}`,
    );
    console.log(
      `     ${chalk.white("• Salary negotiable:")} ${chalk.yellow(stats.salaryRange.negotiable)} jobs`,
    );

    // ========== PHASE 2: DATABASE CONNECTION ==========
    boxedMessage("🔌 PHASE 2: Database Connection", "info");

    spinner = startSpinner("Establishing MongoDB connection...", "cyan");
    await sleep(1000);
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    stopSpinner(spinner);

    console.log(
      `  ${chalk.green("✅")} Connected to: ${chalk.gray(mongoose.connection.host)}/${chalk.gray(mongoose.connection.name)}`,
    );

    // Check if JobPost collection exists and has existing data
    const existingCount = await JobPost.countDocuments();
    if (existingCount > 0) {
      console.log(
        `  ${chalk.yellow("⚠️")} Collection already has ${chalk.yellow(existingCount)} existing document(s)`,
      );
    }

    // ========== PHASE 3: DATA INSERTION ==========
    boxedMessage("📥 PHASE 3: Data Insertion", "info");

    await progressBar("Preparing bulk insert operation...", 800, 10);

    console.log(
      `  ${chalk.cyan(frames.rocket[0])} Starting bulk insertion of ${chalk.yellow(sanitized.length)} jobs...\n`,
    );

    // Insert with ordered: false to continue on individual errors
    spinner = startSpinner("Inserting into MongoDB...", "green");
    const result = await JobPost.insertMany(sanitized, {
      ordered: false,
      timeout: 30000,
    });
    stopSpinner(spinner);

    console.log(`\n  ${chalk.green("✅")} Insertion complete!`);

    // ========== PHASE 4: POST-INSERTION VERIFICATION ==========
    boxedMessage("🔎 PHASE 4: Post-insertion Verification", "info");

    await progressBar("Verifying inserted data...", 600, 8);

    const finalCount = await JobPost.countDocuments();

    console.log(
      `  ${chalk.green("✅")} Documents in collection: ${chalk.yellow(finalCount)}`,
    );
    console.log(
      `  ${chalk.green("✅")} Newly inserted: ${chalk.yellow(result.length)}`,
    );
    console.log(
      `  ${chalk.green("✅")} Expected insertions: ${chalk.yellow(sanitized.length)}`,
    );

    if (result.length !== sanitized.length) {
      console.log(
        `  ${chalk.yellow("⚠️")} Mismatch detected! ${chalk.yellow(sanitized.length - result.length)} job(s) may have been skipped due to duplicate keys.`,
      );
    }

    // Sample verification
    const sampleJobs = await JobPost.find().sort({ createdAt: -1 }).limit(3);
    console.log(`\n  ${chalk.cyan("📋 Sample of inserted jobs:")}`);
    sampleJobs.forEach((job, i) => {
      console.log(
        `     ${chalk.green(`${i + 1}.`)} ${chalk.white(job.madrashaName)} | ${chalk.yellow(job.positionWanted)} | ${chalk.gray(job.location.district)}`,
      );
    });

    // Build indexes for performance
    spinner = startSpinner("Building database indexes...", "cyan");
    await JobPost.collection.createIndex({ status: 1 });
    await JobPost.collection.createIndex({ postedBy: 1 });
    await JobPost.collection.createIndex({ "location.district": 1 });
    await JobPost.collection.createIndex({ createdAt: -1 });
    await JobPost.collection.createIndex({ teacherGender: 1 });
    stopSpinner(spinner);
    console.log(`  ${chalk.green("✅")} Indexes built successfully!`);

    // ========== PHASE 5: FINAL STATISTICS ==========
    const finalStats = generateJobStats(sanitized);

    boxedMessage("📊 FINAL REPORT", "success");
    console.log(`
  ${chalk.cyan("╔════════════════════════════════════╗")}
  ${chalk.cyan("║")}     ${chalk.yellow("📈 SEEDING SUMMARY")}              ${chalk.cyan("║")}
  ${chalk.cyan("╠════════════════════════════════════╣")}
  ${chalk.cyan("║")}  ${chalk.white("Total Jobs Inserted:")}   ${chalk.green(finalStats.total.toString().padStart(5, " "))}      ${chalk.cyan("║")}
  ${chalk.cyan("║")}  ${chalk.white("Total Hire Positions:")}  ${chalk.yellow(finalStats.totalHiringPositions.toString().padStart(5, " "))}      ${chalk.cyan("║")}
  ${chalk.cyan("║")}  ${chalk.white("Male Posts:")}           ${chalk.blue(finalStats.byGender.male.toString().padStart(5, " "))}      ${chalk.cyan("║")}
  ${chalk.cyan("║")}  ${chalk.white("Female Posts:")}         ${chalk.magenta(finalStats.byGender.female.toString().padStart(5, " "))}      ${chalk.cyan("║")}
  ${chalk.cyan("║")}  ${chalk.white("Districts Covered:")}    ${chalk.cyan(Object.keys(finalStats.byDistrict).length.toString().padStart(5, " "))}      ${chalk.cyan("║")}
  ${chalk.cyan("║")}  ${chalk.white("Unique Positions:")}     ${chalk.green(Object.keys(finalStats.byPosition).length.toString().padStart(5, " "))}      ${chalk.cyan("║")}
  ${chalk.cyan("╚════════════════════════════════════╝")}
    `);

    // Top districts
    const topDistricts = Object.entries(finalStats.byDistrict)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    console.log(`  ${chalk.cyan("🏙️  Top 5 Districts:")}`);
    topDistricts.forEach(([district, count], i) => {
      const bar = "█".repeat(Math.min(count, 30));
      console.log(
        `     ${chalk.yellow(`${i + 1}.`)} ${chalk.white(district.padEnd(15, " "))} ${chalk.green(bar)} ${chalk.cyan(count)}`,
      );
    });

    // ========== CELEBRATION 🎉 ==========
    await celebrationAnimation();

    // Clean disconnect
    spinner = startSpinner("Closing database connection...", "cyan");
    await mongoose.disconnect();
    stopSpinner(spinner);
    console.log(`  ${chalk.green("✅")} MongoDB disconnected gracefully\n`);

    boxedMessage("🎯 SEED OPERATION COMPLETED SUCCESSFULLY! 🎯", "success");

    process.exit(0);
  } catch (error) {
    // ========== ERROR HANDLING ==========
    stopSpinner(animationInterval);

    boxedMessage("💥 SEED OPERATION FAILED!", "error");
    console.log(
      `\n  ${chalk.red("❌ Error:")} ${chalk.redBright(error.message)}`,
    );

    if (error.writeErrors) {
      console.log(`\n  ${chalk.yellow("⚠️ Write Errors:")}`);
      error.writeErrors.slice(0, 5).forEach((writeErr, i) => {
        console.log(
          `     ${chalk.yellow(`${i + 1}.`)} Index: ${writeErr.index}, Code: ${writeErr.code}`,
        );
      });
      if (error.writeErrors.length > 5) {
        console.log(
          `     ${chalk.gray(`... and ${error.writeErrors.length - 5} more`)}`,
        );
      }
    }

    if (error.result?.insertedIds) {
      console.log(
        `\n  ${chalk.yellow("📝 Partially inserted:")} ${chalk.yellow(error.result.insertedIds.length)} job(s) before failure`,
      );
    }

    console.log(`\n  ${chalk.gray("Stack trace:")}`);
    console.log(
      `  ${chalk.gray(error.stack?.split("\n").slice(1).join("\n  "))}`,
    );

    // Safe disconnect
    try {
      await mongoose.disconnect();
      console.log(`\n  ${chalk.green("✅")} MongoDB disconnected safely`);
    } catch (disconnectErr) {
      console.log(
        `\n  ${chalk.red("❌")} Could not disconnect from MongoDB: ${disconnectErr.message}`,
      );
    }

    process.exit(1);
  }
};

// ============================================================
// 🎯 EXECUTION
// ============================================================

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.log(chalk.red(`\n  ❌ Unhandled Rejection at:`), promise);
  console.log(chalk.red(`  Reason:`), reason);
  process.exit(1);
});

// Handle SIGINT (Ctrl+C) gracefully
process.on("SIGINT", async () => {
  boxedMessage("⚠️  Seed interrupted by user (Ctrl+C)", "warning");
  try {
    await mongoose.disconnect();
    console.log(`  ${chalk.green("✅")} MongoDB disconnected`);
  } catch (err) {
    console.log(`  ${chalk.red("❌")} Disconnect error: ${err.message}`);
  }
  process.exit(0);
});

// Execute the seeder
seedBulkJobData();
