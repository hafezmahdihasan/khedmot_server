import { z } from "zod";

const createJobSchema = z.object({
  madrashaNameEn: z.string().min(2, "Madrasha name in English is required"),
  madrashaNameBn: z.string().min(2, "Madrasha name in Bengali is required"),
  areaEn: z.string().optional().default(""),
  areaBn: z.string().optional().default(""),
  thanaEn: z.string().optional().default(""),
  thanaBn: z.string().optional().default(""),
  districtEn: z.string().min(2, "District in English is required"),
  districtBn: z.string().min(2, "District in Bengali is required"),
  salary: z.string().min(1, "Salary is required"),
  positionWantedEn: z.string().min(2, "Position wanted in English is required"),
  positionWantedBn: z.string().min(2, "Position wanted in Bengali is required"),
  educationRequiredEn: z
    .string()
    .min(2, "Education required in English is required"),
  educationRequiredBn: z
    .string()
    .min(2, "Education required in Bengali is required"),
  contactPhone: z.string().min(8, "Contact phone is required"),
  teacherGender: z.enum(["male", "female", "any"]),
  hiringCount: z.number().int().min(1, "Hiring count must be at least 1"),
  recaptchaToken: z.string().min(1, "reCAPTCHA token is required"),
});

const updateJobSchema = z.object({
  madrashaNameEn: z.string().min(2).optional(),
  madrashaNameBn: z.string().min(2).optional(),
  areaEn: z.string().optional(),
  areaBn: z.string().optional(),
  thanaEn: z.string().optional(),
  thanaBn: z.string().optional(),
  districtEn: z.string().min(2).optional(),
  districtBn: z.string().min(2).optional(),
  salary: z.string().optional(),
  positionWantedEn: z.string().min(2).optional(),
  positionWantedBn: z.string().min(2).optional(),
  educationRequiredEn: z.string().min(2).optional(),
  educationRequiredBn: z.string().min(2).optional(),
  contactPhone: z.string().min(8).optional(),
  teacherGender: z.enum(["male", "female", "any"]).optional(),
  hiringCount: z.number().int().min(1).optional(),
});

const reportJobSchema = z.object({
  reason: z.enum(["Job expired", "False Job", "Fake Job", "Job Hired"]),
  recaptchaToken: z.string().optional(),
});

export { createJobSchema, updateJobSchema, reportJobSchema };
