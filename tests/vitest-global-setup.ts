import { prepareTestDatabase, UNIT_DATABASE_URL } from "./test-db";

export default function globalSetup() {
  return prepareTestDatabase(UNIT_DATABASE_URL);
}
