import { z } from "zod";

export const getNotificationsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export type GetNotificationsData = z.infer<typeof getNotificationsSchema>;