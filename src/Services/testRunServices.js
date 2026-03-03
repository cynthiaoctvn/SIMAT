const axios = require("axios");

class TestRunService {
  constructor(prisma) {
    this.prisma = prisma;

    this.JENKINS_BASE_URL = process.env.JENKINS_URL;
    this.JOB_NAME = "eksekusi-ulang";

    this.AUTH = {
      username: process.env.JENKINS_USER,
      password: process.env.JENKINS_TOKEN,
    };
  }

  async getLatestAllureSummary() {
    try {
      const buildRes = await axios.get(
        `${this.JENKINS_BASE_URL}/job/${this.JOB_NAME}/lastBuild/api/json`,
        { auth: this.AUTH }
      );

      const buildNumber = buildRes.data.number;

      const allureRes = await axios.get(
        `${this.JENKINS_BASE_URL}/job/${this.JOB_NAME}/${buildNumber}/allure/widgets/summary.json`,
        { auth: this.AUTH }
      );

      return {
        buildNumber,
        ...allureRes.data.statistic,
      };
    } catch (err) {
      if (err.response?.status === 404) {
        console.log("Allure report belum tersedia. Skip saveLatestTestRun.");
        return null;
      }

      throw err;
    }
  }

  async saveLatestTestRun({ scope, target }) {
    if (!scope || !target) {
      throw new Error("'scope' and 'target' parameters are required.");
    }

    const summary = await this.getLatestAllureSummary();

    if (!summary) return null;

    const totalFail = summary.failed + summary.broken;
    const status = totalFail > 0 ? "FAILED" : "PASSED";

    return this.prisma.test_run.upsert({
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
        allureUrl: `/job/${this.JOB_NAME}/${summary.buildNumber}/allure`,
      },
      create: {
        scope,
        scopeValue: target,
        totalPass: summary.passed,
        totalFail,
        status,
        executedAt: new Date(),
        allureUrl: `/job/${this.JOB_NAME}/${summary.buildNumber}/allure`,
      },
    });
  }

}

module.exports = TestRunService;