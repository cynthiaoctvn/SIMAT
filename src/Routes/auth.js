const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth");

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const UserService = require("../Services/UserServices");
const UserController = require("../controllers/UserController");

const userServiceInstance = new UserService(prisma);
const userController = new UserController(userServiceInstance);

router.post("/login", userController.login);
router.post("/logout", userController.logout);
router.get("/me", authMiddleware, userController.me);
router.put("/edit-profile", authMiddleware, userController.updateProfile);

module.exports = router;