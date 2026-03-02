const express = require("express");
const router = express.Router();

const authMiddleware = require("../Middleware/auth");
const role = require("../Middleware/role");

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// import class
const UserService = require("../services/UserServices");
const UserController = require("../controllers/UserController");

// buat instance
const userService = new UserService(prisma);
const userController = new UserController(userService);

// DASHBOARD QA
router.get(
  "/dashboard",
  authMiddleware,
  role("qa"),
  (req, res) => {
    res.json({ message: "Dashboard khusus QA" });
  }
);

// SUITES
router.get(
  "/suites",
  authMiddleware,
  role("qa", "developer"),
  (req, res) => {
    res.json({ message: "Data suites" });
  }
);

// DEVELOPERS
router.get(
  "/developers",
  authMiddleware,
  userController.getDevelopers
);

module.exports = router;