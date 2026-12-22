import { E2E_DATABASE_URL, prepareTestDatabase } from "../tests/test-db";

export default function globalSetup() {
  return prepareTestDatabase(E2E_DATABASE_URL);
}
