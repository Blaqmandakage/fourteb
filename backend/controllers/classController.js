
const Student = require("../models/Student");

const getAllClasses = async (req, res) => {
  try {
    const classes = [
      "Creche",
      "Nursery 1",
      "Nursery 2",
      "Primary 1",
      "Primary 2",
      "Primary 3",
      "Primary 4",
      "Primary 5"
    ];

    const classData = await Promise.all(
      classes.map(async (className) => {
        const totalStudents = await Student.countDocuments({
          currentClass: className,
          isActive: true
        });

        return {
          className,
          totalStudents
        };
      })
    );

    return res.status(200).json({
      success: true,
      message: "Classes retrieved successfully",
      data: classData
    });

  } catch (error) {
    console.error("Class retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve classes"
    });
  }
};

//
const getStudentsByClass = async (req, res) => {
  try {
    const { className } = req.params;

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
        message: "Invalid class selected"
      });
    }

    const students = await Student.find({
      currentClass: className,
      isActive: true
    })
      .select("-__v")
      .sort({ firstName: 1 });

    return res.status(200).json({
      success: true,
      message: "Students retrieved successfully",
      totalStudents: students.length,
      data: students
    });

  } catch (error) {
    console.error("Students by class error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve students by class"
    });
  }
};

// Get class summary
const getClassSummary = async (req, res) => {
  try {
    const totalActiveStudents = await Student.countDocuments({
      isActive: true
    });

    const totalInactiveStudents = await Student.countDocuments({
      isActive: false
    });

    const classSummary = await Student.aggregate([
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
      }
    ]);

    const classes = [
      "Creche",
      "Nursery 1",
      "Nursery 2",
      "Primary 1",
      "Primary 2",
      "Primary 3",
      "Primary 4",
      "Primary 5"
    ];

    const summary = classes.map((className) => {
      const found = classSummary.find(
        (item) => item._id === className
      );

      return {
        className,
        totalStudents: found ? found.totalStudents : 0
      };
    });

    return res.status(200).json({
      success: true,
      message: "Class summary retrieved successfully",
      data: {
        totalActiveStudents,
        totalInactiveStudents,
        classes: summary
      }
    });

  } catch (error) {
    console.error("Class summary error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve class summary"
    });
  }
};


module.exports = {
  getAllClasses,
    getStudentsByClass,
    getClassSummary
};
