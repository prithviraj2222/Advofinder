import { z } from "zod";

export const createReviewSchema = z.object({
  lawyerId: z.coerce.number().int().positive("Invalid lawyer ID"),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  review: z.string().trim().optional(),
});

export const updateReviewSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  review: z.string().trim().optional(),
});

export const getLawyerReviewsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export type CreateReviewData = z.infer<typeof createReviewSchema>;
export type UpdateReviewData = z.infer<typeof updateReviewSchema>;
export type GetLawyerReviewsData = z.infer<typeof getLawyerReviewsSchema>;