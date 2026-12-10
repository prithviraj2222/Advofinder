import { z } from "zod";

export const createAnswerSchema = z.object({
  questionId: z.coerce.number().int().positive("Invalid question ID"),
  answer: z.string().trim().min(1, "Answer cannot be empty"),
});

export const updateAnswerSchema = z.object({
  answer: z.string().trim().min(1, "Answer cannot be empty"),
});

export type CreateAnswerData = z.infer<typeof createAnswerSchema>;
export type UpdateAnswerData = z.infer<typeof updateAnswerSchema>;