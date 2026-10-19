import { z } from "zod";

export const createBlogCategorySchema = z.object({
  name: z.string().trim().min(2),
});

export const updateBlogCategorySchema = z.object({
  name: z.string().trim().min(2),
});

export const blogCategoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).optional(),
  search: z.string().trim().optional(),
  sortBy: z.enum(["name", "createdAt"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export type CreateBlogCategoryData = z.infer<typeof createBlogCategorySchema>;
export type UpdateBlogCategoryData = z.infer<typeof updateBlogCategorySchema>;
export type BlogCategoryQueryData = z.infer<typeof blogCategoryQuerySchema>;
