const Attendance = require("../models/attendance");
const Student = require("../models/Student");
const mongoose = require("mongoose");

const markAttendance = async (req, res) => {
  try {
    const { studentId, date, status, remarks } = req.body;

    if (!studentId || !date || !status) {
      return res.status(400).json({
        success: false,
        message: "Student ID, date and status are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const validStatuses = ["Present", "Absent", "Late", "Excused"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status"
      });
    }

    const student = await Student.findById(studentId);

    if (!student || !student.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active student not found"
      });
    }

    const attendance = await Attendance.create({
      student: student._id,
      className: student.currentClass,
      date,
      status,
      remarks,
      recordedBy: req.user.id
    });

    return res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
      data: attendance
    });

  } catch (error) {
    console.error("Mark attendance error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Attendance has already been recorded for this student on this date"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to mark attendance"
    });
  }
};

// Get attendance records for a specific class on a specific date
const getClassAttendance = async (req, res) => {
  try {
    const { className, date } = req.query;

    if (!className || !date) {
      return res.status(400).json({
        success: false,
        message: "Class name and date are required"
      });
    }

    const validClasses = [
      "Creche",
      "Nursery 1",
      "Nursery 2",
      "Primary 1",
      "Primary 2",
      "Primary 3",
      "Primary 4",
      "Primary 5"
    ];

    if (!validClasses.includes(className)) {
      return res.status(400).json({
        success: false,
        message: "Invalid class name"
      });
    }

    const startDate = new Date(`${date}T00:00:00.000Z`);
    const endDate = new Date(`${date}T23:59:59.999Z`);

    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date"
      });
    }

    // const attendance = await Attendance.find({
    //   className,
    //   date: { $gte: startDate, $lte: endDate }
    // })
    const attendance = await Attendance.find({
  className,
  isDeleted: false,
  date: {
    $gte: startDate,
    $lt: endDate
  }
})
      .populate("student", "firstName lastName admissionNumber")
      .populate("recordedBy", "firstName lastName")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      message: "Class attendance retrieved successfully",
      className,
      date,
      totalRecords: attendance.length,
      data: attendance
    });

  } catch (error) {
    console.error("Get class attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve class attendance"
    });
  }
};
// Get attendance records for a specific student
const getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(studentId);
    

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // const attendance = await Attendance.find({
    //   student: studentId
    // })
    //   .populate("recordedBy", "firstName lastName")
    //   .sort({ date: -1 });

    const attendance = await Attendance.find({
  student: studentId,
  isDeleted: false
})
  .populate("recordedBy", "firstName lastName")
  .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      message: "Student attendance history retrieved successfully",
      student: {
        id: student._id,
        admissionNumber: student.admissionNumber,
        firstName: student.firstName,
        lastName: student.lastName,
        currentClass: student.currentClass
      },
      totalRecords: attendance.length,
      data: attendance
    });

  } catch (error) {
    console.error("Get student attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve student attendance"
    });
  }
};
// Get attendance summary for a specific student
const getStudentAttendanceSummary = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // const records = await Attendance.find({
    //   student: studentId
    // });
    const records = await Attendance.find({
    student: studentId,
    isDeleted: false
    });

    const totalRecords = records.length;

    const summary = {
      present: records.filter(record => record.status === "Present").length,
      absent: records.filter(record => record.status === "Absent").length,
      late: records.filter(record => record.status === "Late").length,
      excused: records.filter(record => record.status === "Excused").length
    };

    const attendancePercentage = totalRecords === 0
      ? 0
      : Number(
          (((summary.present + summary.late) / totalRecords) * 100).toFixed(2)
        );

    return res.status(200).json({
      success: true,
      message: "Student attendance summary retrieved successfully",
      student: {
        id: student._id,
        admissionNumber: student.admissionNumber,
        firstName: student.firstName,
        lastName: student.lastName,
        currentClass: student.currentClass
      },
      totalRecords,
      summary,
      attendancePercentage
    });

  } catch (error) {
    console.error("Attendance summary error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve attendance summary"
    });
  }
};
// Update an existing attendance record
const updateAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const { status, remarks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(attendanceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance ID"
      });
    }

    const validStatuses = ["Present", "Absent", "Late", "Excused"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status"
      });
    }

    const attendance = await Attendance.findById(attendanceId);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found"
      });
    }

    if (status) attendance.status = status;
    if (remarks !== undefined) attendance.remarks = remarks;

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Attendance record updated successfully",
      attendance
    });

  } catch (error) {
    console.error("Update attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update attendance record"
    });
  }
};
// Soft delete an attendance record
const deleteAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(attendanceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance ID"
      });
    }

    const attendance = await Attendance.findById(attendanceId);

    if (!attendance || attendance.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found"
      });
    }

    attendance.isDeleted = true;

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Attendance record deleted successfully"
    });

  } catch (error) {
    console.error("Delete attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete attendance record"
    });
  }
};

module.exports = { 
    markAttendance,
    getClassAttendance,
    getStudentAttendance,
    getStudentAttendanceSummary,
    updateAttendance,
    deleteAttendance
 };