const express = require("express");
const router = express.Router();

const studentUpload = require("../middleware/studentUpload");
const uploadTest = require("../controllers/uploadTestController");
const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  studentUpload.single("studentPhoto"),
  uploadTest
);

module.exports = router;