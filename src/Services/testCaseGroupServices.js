const { getParentTestCase } = require("../utils/groupTestcase");

class TestCaseGroupService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async getGroupedTestCases(user) {
    const { role, id: userId } = user;

    const tasks = await this.getTasks(role, userId);

    if (role === "dev" && tasks.length === 0) {
      return [];
    }

    const taskBySuiteName = this.mapTaskBySuite(tasks);

    const tests = await this.getTestSpecs(role, taskBySuiteName);

    return this.groupTests(tests, taskBySuiteName);
  }

  async getTasks(role, userId) {
    return this.prisma.task_management.findMany({
      where:
        role === "dev"
          ? {
              assignDevId: userId,
              is_hidden: false,
            }
          : {},
      include: {
        assignDev: {
          select: {
            id: true,
            username: true,
          },
        },
      },
      orderBy: { updated_at: "desc" },
    });
  }

  mapTaskBySuite(tasks) {
    const map = new Map();
    for (const task of tasks) {
      if (!map.has(task.suiteName)) {
        map.set(task.suiteName, task);
      }
    }
    return map;
  }

  async getTestSpecs(role, taskMap) {
    return this.prisma.test_specs.findMany({
      where:
        role === "dev"
          ? {
              suiteName: {
                in: Array.from(taskMap.keys()),
              },
            }
          : {},
      orderBy: { suiteName: "asc" },
    });
  }

  groupTests(tests, taskMap) {
    const grouped = {};

    for (const test of tests) {
      const parent = getParentTestCase(test.suiteName);

      if (!grouped[parent]) {
        grouped[parent] = {
          parentCode: parent,
          totalTests: 0,
          passed: 0,
          failed: 0,
          broken: 0,
          testCases: [],
        };
      }

      const task = taskMap.get(test.suiteName);

      grouped[parent].testCases.push({
        ...test,
        taskStatus: task?.status || "",
        taskId: task?.id || null,
        assignDev: task?.assignDev || null,
      });

      grouped[parent].totalTests++;

      if (test.status === "PASSED") grouped[parent].passed++;
      if (test.status === "FAILED") grouped[parent].failed++;
      if (test.status === "BROKEN") grouped[parent].broken++;
    }

    Object.values(grouped).forEach((group) =>
      group.testCases.sort((a, b) =>
        a.suiteName.localeCompare(b.suiteName)
      )
    );

    return Object.values(grouped);
  }
}

module.exports = TestCaseGroupService;