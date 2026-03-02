const express = require("express");
const router = express.Router();


const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const authMiddleware = require("../Middleware/auth");

const TaskManagementService = require("../Services/taskManagementServices");
const TaskManagementController = require("../Controllers/taskManagementController");

const TaskManagementServiceInstance = new TaskManagementService(prisma);
const TaskManagementControllerInstance = new TaskManagementController(TaskManagementServiceInstance);


// GET semua issue (filter via query)
router.get(
  "/issues",
  authMiddleware, // cek token & set req.user
  TaskManagementControllerInstance.getTasksController // controller get issue
);

// UPDATE status issue
router.patch(
  "/issues/:id/status",
  authMiddleware,
  TaskManagementControllerInstance.updateTaskStatusController
);

module.exports = router;
