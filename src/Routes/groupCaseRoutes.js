const express = require("express");
const router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const TestCaseGroupService = require("../Services/testCaseGroupServices");
const TestCaseGroupController = require("../Controllers/testCaseGroupController");

const testCaseGroupServiceInstance = new TestCaseGroupService(prisma);
const testCaseGroupControllerInstance = new TestCaseGroupController(testCaseGroupServiceInstance);

const authMiddleware = require("../Middleware/auth");

// GET /grouped-testcases
//  Mengambil daftar test case yang sudah dikelompokkan berdasarkan parent suite test case.
router.get(
  "/grouped-testcases",
  authMiddleware,      // cek token & set req.user
  testCaseGroupControllerInstance.getGroupedTestCases  // controller grouping test cases
);

// Export router untuk digunakan di app utama
module.exports = router;
