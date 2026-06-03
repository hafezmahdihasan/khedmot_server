import { z } from "zod";

const createNoticeCategorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
});

const updateNoticeCategorySchema = z.object({
  name: z.string().min(2).optional(),
});

const createNoticeSchema = z.object({
  title: z.string().min(2, "Title is required"),
  categoryId: z.string().min(1, "Category is required"),
  tags: z.array(z.string()).optional(),
  content: z.string().min(10, "Content must be at least 10 characters"),
  isPublished: z.boolean().optional(),
});

const updateNoticeSchema = z.object({
  title: z.string().min(2).optional(),
  categoryId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  content: z.string().min(10).optional(),
  isPublished: z.boolean().optional(),
});

const searchNoticeSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  tag: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export {
  createNoticeCategorySchema,
  updateNoticeCategorySchema,
  createNoticeSchema,
  updateNoticeSchema,
  searchNoticeSchema,
};
