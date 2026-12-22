import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// RLS is on with no policies, so Supabase's auto-generated API cannot read or
// write this table. The app connects as the table owner, which bypasses RLS.
export const todos = pgTable(
  "todos",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: text("title").notNull(),
    description: text("description"),
    completed: boolean("completed").notNull().default(false),
    ...timestamps,
  },
  (table) => [index("todos_completed_idx").on(table.completed)],
).enableRLS();

export type Todo = typeof todos.$inferSelect;
export type NewTodo = typeof todos.$inferInsert;
