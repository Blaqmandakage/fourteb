const Student = require("../models/Student");
const User = require("../models/user");
const Attendance = require("../models/attendance");
// Function to get dashboard overview
const getDashboardOverview = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();

    const activeStudents = await Student.countDocuments({
      isActive: true
    });

    const inactiveStudents = await Student.countDocuments({
      isActive: false
    });

    const totalStaff = await User.countDocuments({
      role: { $in: ["admin", "registrar", "teacher", "accountant"] }
    });

    const activeStaff = await User.countDocuments({
      role: { $in: ["admin", "registrar", "teacher", "accountant"] },
      isActive: true
    });

    return res.status(200).json({
      success: true,
      message: "Dashboard overview retrieved successfully",
      data: {
        students: {
          total: totalStudents,
          active: activeStudents,
          inactive: inactiveStudents
        },
        staff: {
          total: totalStaff,
          active: activeStaff
        }
      }
    });

  } catch (error) {
    console.error("Dashboard overview error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard overview"
    });
  }
};
 // Function to get class distribution
const getClassDistribution = async (req, res) => {
  try {
    const classDistribution = await Student.aggregate([
      {
        $match: {
          isActive: true
        }
      },
      {
        $group: {
          _id: "$currentClass",
          totalStudents: { $sum: 1 }
        }
      },
      {
        $sort: {
          _id: 1
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      message: "Class distribution retrieved successfully",
      data: classDistribution.map(item => ({
        className: item._id,
        totalStudents: item.totalStudents
      }))
    });

  } catch (error) {
    console.error("Class distribution error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve class distribution"
    });
  }
};
// Function to get recent students
const getRecentStudents = async (req, res) => {
  try {
    const recentStudents = await Student.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("admissionNumber firstName lastName currentClass createdAt");

    return res.status(200).json({
      success: true,
      message: "Recent students retrieved successfully",
      data: recentStudents
    });

  } catch (error) {
    console.error("Recent students error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve recent students"
    });
  }
};
const getRecentStaff = async (req, res) => {
  try {
    const recentStaff = await User.find({
      role: { $in: ["admin", "registrar", "teacher", "accountant"] }
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("firstName lastName email role createdAt");

    return res.status(200).json({
      success: true,
      message: "Recent staff retrieved successfully",
      data: recentStaff
    });

  } catch (error) {
    console.error("Recent staff error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve recent staff"
    });
  }
};

const getTodayAttendanceOverview = async (req, res) => {
  try {
    // Get the current Nigerian date
    const nigeriaTime = new Date(
      new Date().toLocaleString("en-US", {
        timeZone: "Africa/Lagos"
      })
    );

    const today = new Date(nigeriaTime);
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendance = await Attendance.aggregate([
      {
        $match: {
          date: {
            $gte: today,
            $lt: tomorrow
          },
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 }
        }
      }
    ]);

    const summary = {
      Present: 0,
      Absent: 0,
      Late: 0,
      Excused: 0
    };

    attendance.forEach(record => {
      summary[record._id] = record.total;
    });

    return res.status(200).json({
      success: true,
      message: "Today's attendance overview retrieved successfully",
      data: {
        date: today,
        totalRecords: Object.values(summary).reduce(
          (sum, count) => sum + count,
          0
        ),
        summary
      }
    });

  } catch (error) {
    console.error("Today's attendance overview error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve today's attendance overview"
    });
  }
};

// const getTodayAttendanceOverview = async (req, res) => {
//   try {
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const tomorrow = new Date(today);
//     tomorrow.setDate(tomorrow.getDate() + 1);

//     const attendance = await Attendance.aggregate([
//       {
//         $match: {
//           date: {
//             $gte: today,
//             $lt: tomorrow
//           },
//           isDeleted: { $ne: true }
//         }
//       },
//       {
//         $group: {
//           _id: "$status",
//           total: { $sum: 1 }
//         }
//       }
//     ]);

//     const summary = {
//       Present: 0,
//       Absent: 0,
//       Late: 0,
//       Excused: 0
//     };

//     attendance.forEach(record => {
//       summary[record._id] = record.total;
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Today's attendance overview retrieved successfully",
//       data: {
//         date: today,
//         totalRecords: Object.values(summary).reduce((sum, count) => sum + count, 0),
//         summary
//       }
//     });

//   } catch (error) {
//     console.error("Today's attendance overview error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to retrieve today's attendance overview"
//     });
//   }
// };

module.exports = { 
  getDashboardOverview,
  getClassDistribution,
  getRecentStudents,
  getRecentStaff,
  getTodayAttendanceOverview
 };