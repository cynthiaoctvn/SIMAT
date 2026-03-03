const express = require("express");
const router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const JenkinsService = require("../Services/jenkinsServices");
const TestRunService = require("../Services/testRunServices");
const DefectService = require("../Services/defectServices");
const JenkinsController = require("../Controllers/jenkinsController");

const authMiddleware = require("../Middleware/auth");

// ===== Instantiate Services =====
const jenkinsService = new JenkinsService();
const testRunService = new TestRunService(prisma);
const defectService = new DefectService(prisma);

// ===== Inject ke Controller =====
const jenkinsController = new JenkinsController({
  jenkinsService,
  testRunService,
  defectService,
});

// ===== Routes =====
router.post(
  "/jenkins/rerun/spec",
  authMiddleware,
  jenkinsController.rerunSpec
);

router.get(
  "/jenkins/queue/resolve",
  authMiddleware,
  jenkinsController.resolveQueueBuild
);

router.get(
  "/jenkins/build/:buildNumber/progress",
  authMiddleware,
  jenkinsController.getBuildProgress
);

module.exports = router;