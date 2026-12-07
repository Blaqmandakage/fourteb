const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  createStaff,
  getAllStaff,
  updateStaff,
  getStaffById,
  deactivateStaff,
  reactivateStaff
} = require("../controllers/staffController");

// Create staff
router.post(
  "/",
  authenticate,
  authorizeRoles("admin", "superAdmin"),
  createStaff
);
// Get all staff
router.get(
  "/",
  authenticate,
  authorizeRoles("admin", "superAdmin"),
  getAllStaff
);
// Update staff
router.put("/:id", 
  authenticate, 
  authorizeRoles("admin"), 
  updateStaff);
// Get staff by ID
router.get("/:id", 
  authenticate, 
  authorizeRoles("admin"), 
  getStaffById);
// Deactivate staff
router.delete("/:id", 
  authenticate, 
  authorizeRoles("admin"), 
  deactivateStaff);

router.patch("/:id/reactivate", 
  authenticate, 
  authorizeRoles("admin"), 
  reactivateStaff);

module.exports = router;
