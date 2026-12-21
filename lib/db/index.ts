import "server-only";
import { createDb, type Database } from "./client";

// Reuse one connection across hot reloads in development.
const globalForDb = globalThis as unknown as { db?: Database };

export const db = globalForDb.db ?? createDb();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;

export * from "./schema";
