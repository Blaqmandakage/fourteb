const express = require("express");
const router = express.Router();

const { 
    markAttendance,
    getClassAttendance,
    getStudentAttendance,
    getStudentAttendanceSummary,
    updateAttendance,
    deleteAttendance
} = require("../controllers/attendanceController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

// Mark student attendance
router.post(
  "/",
  authenticate,
  authorizeRoles("admin", "registrar", "teacher"),
  markAttendance
);

// Get attendance records for a class on a particular date
router.get(
  "/class",
  authenticate,
  authorizeRoles("admin", "registrar", "teacher"),
  getClassAttendance
);

// Get an individual student's attendance history
router.get(
  "/student/:studentId",
  authenticate,
  authorizeRoles("admin", "registrar", "teacher"),
  getStudentAttendance
);

router.get(
  "/student/:studentId/summary",
  authenticate,
  authorizeRoles("admin", "registrar", "teacher"),
  getStudentAttendanceSummary
);

router.put(
  "/:attendanceId",
  authenticate,
  authorizeRoles("admin", "registrar", "teacher"),
  updateAttendance
);

router.delete(
  "/:attendanceId",
  authenticate,
  authorizeRoles("admin", "registrar"),
  deleteAttendance
);

module.exports = router;