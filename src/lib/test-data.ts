/**
 * Global toggle for seeded test data.
 *
 * TEST_DATA_FLAG=0 -> Test data IS visible / accessible
 * TEST_DATA_FLAG=1 -> Test data is HIDDEN (only real user/admin data shown)
 */
export function isTestDataEnabled(): boolean {
  const raw = (process.env.TEST_DATA_FLAG ?? "1").trim();
  return raw === "0";
}

export function testDataFilter(): { isTestData?: false } {
  return isTestDataEnabled() ? {} : { isTestData: false };
}

