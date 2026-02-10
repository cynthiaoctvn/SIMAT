const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { getLatestAllureSummary } = require("./getLatestAllure");

async function saveLatestTestRun({ scope, target }) {
  console.log("saveLatestTestRun CALLED WITH:", scope, target);

  if (!scope || !target) {
    throw new Error("'scope' and 'target' parameters are required.");
  }

  let summary;

  try {
    summary = await getLatestAllureSummary();
  } catch (err) {
    if (err.response?.status === 404 || err.message?.includes("Allure")) {
      console.log("Allure report belum tersedia. Skip saveLatestTestRun dulu.");
      return null;
    }
    // selain itu error beneran
    throw err;
  }

  // Kalau sampai sini berarti Allure sudah siap
  const totalFail = summary.failed + summary.broken;
  const status = totalFail > 0 ? "FAILED" : "PASSED";

  return prisma.test_run.upsert({
    where: {
      scope_scopeValue: {
        scope,
        scopeValue: target,
      },
    },
    update: {
      totalPass: summary.passed,
      totalFail,
      status,
      executedAt: new Date(),
      allureUrl: `/job/eksekusi-ulang/${summary.buildNumber}/allure`,
    },
    create: {
      scope,
      scopeValue: target,
      totalPass: summary.passed,
      totalFail,
      status,
      executedAt: new Date(),
      allureUrl: `/job/eksekusi-ulang/${summary.buildNumber}/allure`,
    },
  });
}

module.exports = { saveLatestTestRun };
