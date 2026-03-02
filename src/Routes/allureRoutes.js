const express = require("express");
const router = express.Router();


const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const AllureController = require("../Controllers/allureController");
const AllureSyncServices = require("../Services/allureSyncServices");

const allureSyncServicesInstance = new AllureSyncServices(prisma);
const allureControllerInstance = new AllureController(allureSyncServicesInstance);

// Men-trigger proses sinkronisasi hasil test dari Allure ke database
router.post("/allure/sync", allureControllerInstance.syncAllure);

// Export router agar bisa digunakan di app utama
module.exports = router;
