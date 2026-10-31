import { z } from "zod";

export const createBlogSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),

  categoryId: z.coerce.number().int().positive("Invalid category ID"),

  thumbnail: z.string().trim().optional(),

  content: z.string().trim().min(1, "Content is required"),

  publishedAt: z.coerce.date().optional(),
});

export const updateBlogSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),

  categoryId: z.coerce.number().int().positive(),

  thumbnail: z.string().trim().optional(),

  content: z.string().trim().min(1, "Content is required"),

  publishedAt: z.coerce.date(),
});


export const getAllBlogsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().positive().max(100).default(10),

  search: z.string().trim().optional(),

  categoryId: z.coerce.number().int().positive().optional(),
});

export type GetAllBlogsData = z.infer<typeof getAllBlogsSchema>;
export type UpdateBlogData = z.infer<typeof updateBlogSchema>;
export type CreateBlogData = z.infer<typeof createBlogSchema>;
