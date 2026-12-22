import { z } from "zod";

// Messages must never include the value itself: these URLs contain passwords.
const postgresUrl = z.string().superRefine((value, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: "custom", message });

  if (value.includes("[YOUR-PASSWORD]")) {
    return fail(
      "still contains [YOUR-PASSWORD]; replace it with your real password",
    );
  }
  if (!/^postgres(ql)?:\/\//.test(value)) {
    return fail("must start with postgresql://");
  }
  if (!URL.canParse(value)) {
    return fail(
      "is not a valid URL; special characters in the password must be URL-encoded",
    );
  }
});

const envSchema = z.object({
  DATABASE_URL: z.string("is missing").min(1, "is missing").pipe(postgresUrl),
  /** Used only by Drizzle Kit. An empty value counts as not set. */
  DIRECT_URL: z
    .string()
    .optional()
    .transform((value) => value || undefined)
    .pipe(postgresUrl.optional()),
});

export type Env = z.infer<typeof envSchema>;

/** Returns the validated settings, or throws an error listing every problem. */
export function getEnv(
  source: Record<string, string | undefined> = process.env,
): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;

  const problems = result.error.issues.map(
    (issue) => `  - ${issue.path.join(".")} ${issue.message}`,
  );
  throw new Error(
    [
      "Invalid environment variables:",
      ...problems,
      "Check your .env file. See .env.example for the expected values.",
    ].join("\n"),
  );
}
