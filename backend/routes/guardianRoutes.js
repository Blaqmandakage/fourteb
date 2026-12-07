
const express = require("express");
const router = express.Router();

const {
  createGuardian,
    getAllGuardians,
    getGuardianById,
    updateGuardian,
    deactivateGuardian,
    reactivateGuardian,
    linkGuardianToStudent,
    unlinkGuardianFromStudent,
    getGuardianStudents
} = require("../controllers/guardianController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

// Register a guardian
router.post(
  "/",
  authenticate,
  authorizeRoles("admin", "registrar"),
  createGuardian,
 
);

// Get all registered guardians
router.get(
  "/",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getAllGuardians
);

// Get one guardian by ID
router.get(
  "/:id",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getGuardianById
);

// Update guardian details
router.put(
  "/:id",
  authenticate,
  authorizeRoles("admin", "registrar"),
  updateGuardian
);

// Deactivate a guardian
router.patch(
  "/:id/deactivate",
  authenticate,
  authorizeRoles("admin", "registrar"),
  deactivateGuardian
);

router.patch(
  "/:id/reactivate",
  authenticate,
  authorizeRoles("admin", "registrar"),
  reactivateGuardian
);

router.post(
  "/link-student",
  authenticate,
  authorizeRoles("admin", "registrar"),
  linkGuardianToStudent
);

router.delete(
  "/unlink-student",
  authenticate,
  authorizeRoles("admin", "registrar"),
  unlinkGuardianFromStudent
);

router.get(
  "/:id/students",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getGuardianStudents
);

module.exports = router;
