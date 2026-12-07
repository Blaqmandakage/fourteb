
const express = require("express");
const cors = require("cors");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const testRoutes = require("./routes/testRoutes");
const uploadTestRoutes = require("./routes/uploadTestRoutes");
const authRoutes = require("./routes/authRoutes");
const staffRoutes = require("./routes/staffRoutes");
const studentRoutes = require("./routes/studentRoutes");
const classRoutes = require("./routes/classRoutes");
const guardianRoutes = require("./routes/guardianRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const academicSessionRoutes = require("./routes/academicSessionRoutes");

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Main test route
app.get("/fourteb/school", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FOURTEB API is running"
  });
});

// Application routes for testing
app.use("/fourteb/school/test", testRoutes);
app.use("/fourteb/school/upload-test", uploadTestRoutes);

//application routes
app.use("/fourteb/school/auth", authRoutes);
app.use("/fourteb/school/staff", staffRoutes);
app.use("/fourteb/school/students", studentRoutes);
app.use("/fourteb/school/classes", classRoutes);
app.use("/fourteb/school/guardians", guardianRoutes);
app.use("/fourteb/school/attendance", attendanceRoutes);
app.use("/fourteb/school/dashboard", dashboardRoutes);
app.use("/fourteb/school/academic-sessions", academicSessionRoutes);

// Error handling MUST come after all routes
app.use(notFound);
app.use(errorHandler);

module.exports = app;
