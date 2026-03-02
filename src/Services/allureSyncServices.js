const path = require("path");
const { readAllureResults } = require("../utils/allureReader");
const {
  getScreenshotFromTest,
  saveAllureScreenshot,
} = require("../utils/allureScreenshot");

class AllureSyncService {
  constructor(prisma) {
    this.prisma = prisma;
    this.ALLURE_RESULT_DIR = process.env.ALLURE_RESULTS_PATH;

    if (!this.ALLURE_RESULT_DIR) {
      throw new Error(
        "ALLURE_RESULTS_PATH hasn't been configured in the .env file."
      );
    }
  }

  async syncAllureToDatabase() {
    const results = readAllureResults();

    const summary = this.calculateSummary(results);

    const testRun = await this.upsertTestRun(summary);

    await this.syncTestSpecs(results, testRun.id);

    console.log("Allure sync finished!");

    return {
      total: results.length,
      ...summary,
    };
  }

  calculateSummary(results) {
    const totalPass = results.filter(r => r.status === "passed").length;
    const totalFail = results.filter(r => r.status === "failed").length;
    const totalBroken = results.filter(r => r.status === "broken").length;

    const status =
      totalFail + totalBroken > 0 ? "FAILED" : "PASSED";

    return { totalPass, totalFail, totalBroken, status };
  }

  async upsertTestRun({ totalPass, totalFail, status }) {
    return this.prisma.test_run.upsert({
      where: {
        scope_scopeValue: {
          scope: "ALL",
          scopeValue: "ALL",
        },
      },
      update: {
        totalPass,
        totalFail,
        status,
        executedAt: new Date(),
        allureUrl: "/job/eksekusi-ulang/allure",
      },
      create: {
        scope: "ALL",
        scopeValue: "ALL",
        totalPass,
        totalFail,
        status,
        executedAt: new Date(),
        allureUrl: "/job/eksekusi-ulang/allure",
      },
    });
  }

  async syncTestSpecs(results, runId) {
    for (const test of results) {

      const testName = test.name || "UNKNOWN_TEST";

      if (this.isHook(testName)) {
        console.log("SKIP HOOK ENTRY:", testName);
        continue;
      }

      const {
        suiteName,
        specPath,
        statusUpper,
        durationMs,
        errorMessage,
        screenshotFileName,
        testCaseId,
      } = this.extractTestData(test);

      await this.prisma.test_specs.upsert({
        where: {
          specPath_testName: {
            specPath,
            testName,
          },
        },
        update: {
          testCaseId,
          suiteName,
          testName,
          status: statusUpper,
          durationMs,
          errorMessage,
          screenshotUrl: screenshotFileName
            ? path.basename(screenshotFileName)
            : null,
          specPath,
          lastRunAt: new Date(),
          runId,
        },
        create: {
          testCaseId,
          suiteName,
          testName,
          status: statusUpper,
          durationMs,
          errorMessage,
          screenshotUrl: screenshotFileName
            ? path.basename(screenshotFileName)
            : null,
          specPath,
          lastRunAt: new Date(),
          runId,
        },
      });
    }
  }

  extractTestData(test) {
    const suiteLabel = test.labels?.find(l => l.name === "suite");
    const suiteName = suiteLabel?.value || "UNKNOWN";

    const fileLabel = test.labels?.find(l => l.name === "file");
    const specPath =
      fileLabel?.value || test.fullName || "UNKNOWN_SPEC";

    const testName = test.name || "UNKNOWN_TEST";

    const statusUpper =
      (test.status || "unknown").toUpperCase();

    const durationMs =
      test.stop && test.start ? test.stop - test.start : 0;

    const errorMessage =
      ["failed", "broken"].includes(test.status || "")
        ? test.statusDetails?.message ||
          test.statusDetails?.trace ||
          null
        : null;

    const screenshotFileName = getScreenshotFromTest(test);

    if (screenshotFileName) {
      saveAllureScreenshot(
        this.ALLURE_RESULT_DIR,
        screenshotFileName
      );
    }

    const testCaseId =
      test.testCaseId || `${specPath}::${testName}`;

    return {
      suiteName,
      specPath,
      statusUpper,
      durationMs,
      errorMessage,
      screenshotFileName,
      testCaseId,
    };
  }

  isHook(name = "") {
    return (
      /hook/i.test(name) ||
      /before all|after all|before each|after each/i.test(name)
    );
  }
}

module.exports = AllureSyncService;