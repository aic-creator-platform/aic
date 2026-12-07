/* The settings every test run uses: .env.local when it exists (for TEST_DATABASE_URL), then fixed test values for
   anything missing. The app's DATABASE_URL is pointed at the test database, so code under test never sees dev data. */
export function loadTestEnv() {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    // CI: the variables come from the environment
  }
  let url = process.env.TEST_DATABASE_URL;
  // TEST_DB_NAME gives a run its own database (aic_test_amazon, aic_test_money...), so parallel runs never reset
  // each other's data
  const name = process.env.TEST_DB_NAME;
  if (url && name) {
    if (!/^aic_test[a-z0-9_]*$/.test(name)) throw new Error('TEST_DB_NAME must start with aic_test');
    const u = new URL(url);
    u.pathname = '/' + name;
    url = u.toString();
    process.env.TEST_DATABASE_URL = url;
  }
  if (url) process.env.DATABASE_URL = url;
  process.env.APP_URL = 'http://127.0.0.1:3999';
  process.env.BETTER_AUTH_SECRET = 'test-secret-test-secret-test-secret-0001';
  process.env.ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
  delete process.env.ENCRYPTION_KEY_PREVIOUS;
  process.env.CRON_SECRET = 'test-cron-secret-test-cron-secret';
  process.env.EMAIL_TRANSPORT = 'log';
  delete process.env.CLIENT_IP_HEADER;
  return url;
}
