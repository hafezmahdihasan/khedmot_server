import { z } from "zod";

const createJobSchema = z.object({
  madrashaName: z.string().min(2, "Madrasha name is required"),
  area: z.string().optional().default(""),
  thana: z.string().optional().default(""),
  district: z.string().min(2, "District is required"),
  salary: z.string().min(1, "Salary is required"),
  positionWanted: z.string().min(2, "Position wanted is required"),
  educationRequired: z.string().min(2, "Education required is required"),
  contactPhone: z.string().min(8, "Contact phone is required"),
  jobDetails: z.string().min(50, "Job Details is required"),
  teacherGender: z.enum(["male", "female", "any"]),
  hiringCount: z.coerce
    .number()
    .int()
    .min(1, "Hiring count must be at least 1"),
  recaptchaToken: z.string().min(1, "reCAPTCHA token is required"),
});

const updateJobSchema = z.object({
  madrashaName: z.string().min(2).optional(),
  area: z.string().optional().default(""),
  thana: z.string().optional().default(""),
  district: z.string().min(2).optional(),
  salary: z.string().optional(),
  positionWanted: z.string().min(2).optional(),
  educationRequired: z.string().min(2).optional(),
  contactPhone: z.string().min(8).optional(),
  jobDetails: z.string().min(50, "Job Details is required").optional(),
  teacherGender: z.enum(["male", "female", "any"]).optional(),
  hiringCount: z.coerce.number().int().min(1).optional(),
});

const reportJobSchema = z.object({
  reason: z.enum(["Job expired", "False Job", "Fake Job", "Job Hired"]),
  recaptchaToken: z.string().optional(),
});

export { createJobSchema, updateJobSchema, reportJobSchema };
