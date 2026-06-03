import { z } from "zod";

const createNoticeCategorySchema = z.object({
  nameEn: z.string().min(2, "Category name in English is required"),
  nameBn: z.string().min(2, "Category name in Bengali is required"),
});

const updateNoticeCategorySchema = z.object({
  nameEn: z.string().min(2).optional(),
  nameBn: z.string().min(2).optional(),
});

const createNoticeSchema = z.object({
  titleEn: z.string().min(2, "Title in English is required"),
  titleBn: z.string().min(2, "Title in Bengali is required"),
  categoryId: z.string().min(1, "Category is required"),
  tags: z.array(z.string()).optional(),
  contentEn: z
    .string()
    .min(10, "Content in English must be at least 10 characters"),
  contentBn: z
    .string()
    .min(10, "Content in Bengali must be at least 10 characters"),
  isPublished: z.boolean().optional(),
});

const updateNoticeSchema = z.object({
  titleEn: z.string().min(2).optional(),
  titleBn: z.string().min(2).optional(),
  categoryId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  contentEn: z.string().min(10).optional(),
  contentBn: z.string().min(10).optional(),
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
