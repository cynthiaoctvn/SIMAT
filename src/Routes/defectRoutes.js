const express = require("express");
const router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const defectService = require("../Services/defectServices");
const defectController = require("../Controllers/defectController");

const defectServiceInstance = new defectService(prisma);
const defectControllerInstance = new defectController(defectServiceInstance);

const authMiddleware = require("../Middleware/auth");
const requireQA = require("../Middleware/requireQA");

// create defect
router.post(
    "/defects", 
    authMiddleware, // cek token & set req.user
    requireQA, // cek role user dari req.user (harus QA)
    defectControllerInstance.createIssueController // controller create defect
);

// get semua defect yang aktif
router.get(
    "/defects/active", 
    authMiddleware, 
    defectControllerInstance.getActiveIssueController
);

module.exports = router;
