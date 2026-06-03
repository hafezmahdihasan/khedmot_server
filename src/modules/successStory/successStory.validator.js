// src/modules/successStory/successStory.validator.js
import { z } from "zod";

const createStorySchema = z.object({
  userName: z.string().min(2, "User name is required"),
  currentPosition: z.string().min(2, "Current position is required"),
  jobTitle: z.string().min(2, "Job title is required"),
  jobLocation: z.string().min(2, "Job location is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  recaptchaToken: z.string().min(1, "reCAPTCHA token is required"),
});

const updateStorySchema = z.object({
  userName: z.string().min(2).optional(),
  currentPosition: z.string().min(2).optional(),
  jobTitle: z.string().min(2).optional(),
  jobLocation: z.string().min(2).optional(),
  message: z.string().min(10).optional(),
});

export { createStorySchema, updateStorySchema };
