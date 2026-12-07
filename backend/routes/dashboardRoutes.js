const express = require("express");
const router = express.Router();

const {
   getDashboardOverview,
    getClassDistribution,
    getRecentStudents,
    getRecentStaff,
    getTodayAttendanceOverview
  } = require("../controllers/dashboardController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.get(
  "/overview",
  authenticate,
  authorizeRoles("admin"),
  getDashboardOverview
);


router.get(
  "/class-distribution",
  authenticate,
  authorizeRoles("admin"),
  getClassDistribution
);

router.get(
  "/recent-students",
  authenticate,
  authorizeRoles("admin"),
  getRecentStudents
);

router.get(
  "/recent-staff",
  authenticate,
  authorizeRoles("admin"),
  getRecentStaff
);

router.get(
  "/attendance-today",
  authenticate,
  authorizeRoles("admin"),
  getTodayAttendanceOverview
);

module.exports = router;