const express = require("express");
const router = express.Router();

const {
     registerStudent,
     getAllStudents,
     getStudentById,
     updateStudent,
     deactivateStudent,
    reactivateStudent,
    promoteStudent,
    updateStudentPhoto,
    getStudentGuardians
 } = require("../controllers/studentController");
const studentUpload = require("../middleware/studentUpload");
const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");
const { 
    generateStudentPDFRecord,
    downloadStudentPDF
 } = require("../controllers/studentPDFController");


router.post(
  "/",
  authenticate,
  authorizeRoles("admin", "registrar"),
  studentUpload.single("studentPhoto"),
  registerStudent
);

router.get(
  "/",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getAllStudents
);

router.get(
  "/:id",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getStudentById
);

router.put(
  "/:id",
  authenticate,
  authorizeRoles("admin", "registrar"),
  updateStudent
);

router.patch(
  "/:id/deactivate",
  authenticate,
  authorizeRoles("admin", "registrar"),
  deactivateStudent
);

router.patch(
  "/:id/reactivate",
  authenticate,
  authorizeRoles("admin", "registrar"),
  reactivateStudent
);

router.patch(
  "/:id/promote",
  authenticate,
  authorizeRoles("admin", "registrar"),
  promoteStudent
);

router.patch(
  "/:id/photo",
  authenticate,
  authorizeRoles("admin", "registrar"),
  studentUpload.single("studentPhoto"),
  updateStudentPhoto
);

router.post(
  "/:id/generate-pdf",
  authenticate,
  authorizeRoles("admin", "registrar"),
  generateStudentPDFRecord
);

router.get(
  "/:id/download-pdf",
  authenticate,
  authorizeRoles("admin", "registrar"),
  downloadStudentPDF
);

router.get(
  "/:id/guardians",
  authenticate,
  authorizeRoles("admin", "registrar"),
  getStudentGuardians
);

module.exports = router;