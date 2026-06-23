import { z } from "zod";

const acceptTeacherSchema = z.object({
  subscriptionDays: z
    .number()
    .positive("Subscription days must be positive")
    .int("Must be a whole number"),
});

const updateSubscriptionSchema = z.object({
  addDays: z.coerce
    .number()
    .refine((val) => [10, 20, 30, 40, 50, 60].includes(val), {
      message: "addDays must be one of: 10, 20, 30, 40, 50, 60",
    }),
});

const searchTeacherSchema = z.object({
  q: z.string().min(1, "Search query is required"),
});

export { acceptTeacherSchema, updateSubscriptionSchema, searchTeacherSchema };
