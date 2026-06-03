import { z } from "zod";

const pageViewSchema = z.object({
  page: z.string().min(1, "Page is required"),
});

const visitorsQuerySchema = z.object({
  timeframe: z
    .enum(["daily", "weekly", "monthly", "annually"])
    .default("daily"),
  groupBy: z.enum(["country", "city", "region"]).default("country"),
});

const pageViewsQuerySchema = z.object({
  timeframe: z
    .enum(["daily", "weekly", "monthly", "annually"])
    .default("daily"),
});

export { pageViewSchema, visitorsQuerySchema, pageViewsQuerySchema };
