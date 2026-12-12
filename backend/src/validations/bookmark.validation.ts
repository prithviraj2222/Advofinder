import { z } from "zod";

export const toggleBookmarkSchema = z
  .object({
    blogId: z.coerce.number().int().positive("Invalid blog ID").optional(),
    questionId: z.coerce
      .number()
      .int()
      .positive("Invalid question ID")
      .optional(),
    lawyerId: z.coerce.number().int().positive("Invalid lawyer ID").optional(),
  })
  .refine(
    (data) => {
      const providedCount = [
        data.blogId,
        data.questionId,
        data.lawyerId,
      ].filter((v) => v !== undefined).length;
      return providedCount === 1;
    },
    {
      message:
        "Exactly one of blogId, questionId, or lawyerId must be provided",
    },
  );

export const getBookmarksSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  type: z.enum(["blog", "question", "lawyer"]).optional(),
});

export type ToggleBookmarkData = z.infer<typeof toggleBookmarkSchema>;
export type GetBookmarksData = z.infer<typeof getBookmarksSchema>;
