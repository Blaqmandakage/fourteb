
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

// Any logged-in user can access this route
router.get(
  "/protected",
  authenticate,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "You are logged in successfully",
      user: req.user
    });
  }
);

// Only admin can access this route
router.get(
  "/admin",
  authenticate,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome Admin"
    });
  }
);

// Admin and registrar can access this route
router.get(
  "/registration",
  authenticate,
  authorizeRoles("admin", "registrar"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "You can access student registration"
    });
  }
);

module.exports = router;
