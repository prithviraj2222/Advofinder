import { z } from "zod";

export const createQuestionSchema = z.object({
  practiceAreaId: z.coerce.number().int().positive("Invalid practice area ID"),
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  isAnonymous: z.boolean().optional(),
});

export const updateQuestionSchema = z.object({
  practiceAreaId: z.coerce.number().int().positive("Invalid practice area ID"),
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  isAnonymous: z.boolean(),
});

export const getAllQuestionsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().trim().optional(),
  practiceAreaId: z.coerce.number().int().positive().optional(),
});

export type GetAllQuestionsData = z.infer<typeof getAllQuestionsSchema>;
export type UpdateQuestionData = z.infer<typeof updateQuestionSchema>;
export type CreateQuestionData = z.infer<typeof createQuestionSchema>;
