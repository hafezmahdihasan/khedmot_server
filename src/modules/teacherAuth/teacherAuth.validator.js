import { z } from "zod";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().min(8, "Phone number must be at least 8 characters"),
  educationQualification: z
    .string()
    .min(2, "Education qualification must be at least 2 characters"),
  institution: z.string().min(2, "Institution must be at least 2 characters"),
  mobileWalletType: z.enum(["bkash", "nagad", "rocket", "upay"]),
  mobileWalletNumber: z
    .string()
    .min(8, "Mobile wallet number must be at least 8 characters"),
  trxId: z.string().min(5, "Transaction ID must be at least 5 characters"),
  recaptchaToken: z.string().min(1, "reCAPTCHA token is required"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  recaptchaToken: z.string().min(1, "reCAPTCHA token is required"),
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(8).optional(),
  educationQualification: z.string().min(2).optional(),
  institution: z.string().min(2).optional(),
  lang: z.enum(["en", "bn"]).optional(),
});

export {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
};
