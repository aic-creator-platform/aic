/* A connection to the test database for tests that check rows and triggers directly. */
import { createDb } from '../../../db/client';

export const hasDb = !!process.env.TEST_DATABASE_URL;

export function testDb() {
  return createDb(process.env.TEST_DATABASE_URL!, { max: 2 });
}

/** a short random suffix, so rows from one test never collide with another's */
export const uid = () => Math.random().toString(36).slice(2, 8);
