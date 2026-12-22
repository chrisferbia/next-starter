import { z } from "zod";

export const TODO_FILTERS = ["all", "active", "completed"] as const;
export type TodoFilter = (typeof TODO_FILTERS)[number];

// Postgres `integer` tops out at 2^31 - 1; larger ids would fail in the query.
export const todoIdSchema = z.coerce
  .number()
  .int()
  .positive()
  .max(2_147_483_647);

export const todoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(200, "Title must be 200 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer.")
    .nullish()
    .transform((value) => value || null),
});

export type TodoFormInput = z.infer<typeof todoFormSchema>;

/** Parses untrusted URL search params into a safe, typed query. */
export const todoSearchParamsSchema = z.object({
  filter: z.enum(TODO_FILTERS).catch("all"),
  q: z.string().trim().max(100).catch(""),
  page: z.coerce.number().int().positive().catch(1),
});

export type TodoQuery = z.infer<typeof todoSearchParamsSchema>;
