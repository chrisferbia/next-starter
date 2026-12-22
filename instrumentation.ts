import { getEnv } from "@/lib/env";

/** Runs once at startup, so a wrong setting is reported before any page loads. */
export function register() {
  getEnv();
}
