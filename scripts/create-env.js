// scripts/create-env.js
import { writeFileSync } from "fs";

const env = `NODE_ENV=production
PORT=5000
CLIENT_URL=https://madrasajobs.bd
DASHBOARD_URL=https://admin.madrasajobs.bd
MONGO_URI=${process.env.MONGO_URI}
REDIS_URL=${process.env.REDIS_URL}
JWT_SECRET=${process.env.JWT_SECRET}
JWT_REFRESH_SECRET=${process.env.JWT_REFRESH_SECRET}
JWT_EXPIRES_IN=30m
JWT_REFRESH_EXPIRES_IN=15d
JWT_ADMIN_SECRET=${process.env.JWT_ADMIN_SECRET}
JWT_ADMIN_REFRESH_SECRET=${process.env.JWT_ADMIN_REFRESH_SECRET}
JWT_ADMIN_EXPIRES_IN=30m
JWT_ADMIN_REFRESH_EXPIRES_IN=15d
MAGIC_TOKEN_EXPIRES_MIN=15
RESET_TOKEN_EXPIRES_MIN=30
IMAGEKIT_PUBLIC_KEY=${process.env.IMAGEKIT_PUBLIC_KEY}
IMAGEKIT_PRIVATE_KEY=${process.env.IMAGEKIT_PRIVATE_KEY}
IMAGEKIT_URL_ENDPOINT=${process.env.IMAGEKIT_URL_ENDPOINT}
BREVO_API_KEY=${process.env.BREVO_API_KEY}
BREVO_SENDER_EMAIL=noreply@madrasajobs.bd
BREVO_SENDER_NAME=MadrashaJobs.bd
ADMIN_NOTIFY_EMAIL=admin@madrasajobs.bd
RECAPTCHA_SECRET_KEY=${process.env.RECAPTCHA_SECRET_KEY}
IP_GEO_API=https://ipwho.is
APP_NAME=MadrashaJobs.bd
APP_URL=https://madrasajobs.bd
SUPER_ADMIN_EMAIL=superadmin@madrasajobs.bd
SUPER_ADMIN_NAME=Super Admin
SUPER_ADMIN_PASSWORD=${process.env.SUPER_ADMIN_PASSWORD}
`;

writeFileSync(".env", env);
console.log(".env created");
