const express = require("express");
const router = express.Router();

const { 
  getAllClasses,
  getStudentsByClass,
  getClassSummary
 } = require("../controllers/classController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.get(
  "/",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getAllClasses
);

router.get(
  "/:className/students",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getStudentsByClass
);

// Get class summary for the dashboard
router.get(
  "/summary",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getClassSummary
);
module.exports = router;