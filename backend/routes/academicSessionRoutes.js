const express = require("express");
const router = express.Router();

const { 
    createAcademicSession,
    getAllAcademicSessions,
    getAcademicSessionById,
    updateAcademicSession,
    setCurrentAcademicSession,
    deactivateAcademicSession,
    reactivateAcademicSession
} = require("../controllers/academicSessionController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  createAcademicSession
);

router.get(
  "/",
  authenticate,
  authorizeRoles("admin"),
  getAllAcademicSessions
);

router.get(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  getAcademicSessionById
);

router.put(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  updateAcademicSession
);

router.patch(
  "/:id/set-current",
  authenticate,
  authorizeRoles("admin"),
  setCurrentAcademicSession
);

router.patch(
  "/:id/deactivate",
  authenticate,
  authorizeRoles("admin"),
  deactivateAcademicSession
);

router.patch(
  "/:id/reactivate",
  authenticate,
  authorizeRoles("admin"),
  reactivateAcademicSession
);
module.exports = router;