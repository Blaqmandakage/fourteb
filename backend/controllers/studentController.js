const mongoose = require("mongoose");
const Student = require("../models/Student");
const cloudinary = require("../config/cloudinary");

const registerStudent = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      otherNames,
      gender,
      dateOfBirth,
      currentClass,
      guardianName,
      guardianPhone,
      guardianEmail,
      academicSession
    } = req.body;

    // Check required fields
    if (
      !firstName ||
      !lastName ||
      !gender ||
      !dateOfBirth ||
      !currentClass ||
      !guardianName ||
      !guardianPhone ||
      !academicSession
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required student details"
      });
    }

    // Photo is compulsory
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Student photo is required"
      });
    }

    // Generate admission number
    const admissionNumber = `FTB-${Date.now()}`;

    // Save student
    const student = await Student.create({
      admissionNumber,
      firstName,
      lastName,
      otherNames,
      gender,
      dateOfBirth,
      currentClass,
      guardianName,
      guardianPhone,
      guardianEmail,
      studentPhoto: {
        url: req.file.path,
        publicId: req.file.filename
      },
      classHistory: [
        {
          className: currentClass,
          academicSession
        }
      ]
    });

    return res.status(201).json({
      success: true,
      message: "Student registered successfully",
      data: student
    });

  } catch (error) {
    // Remove uploaded photo if database registration fails
    if (req.file && req.file.filename) {
      await cloudinary.uploader.destroy(req.file.filename)
        .catch(() => {});
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Student registration failed"
    });
  }
};


// Get all students with pagination, search, and filtering


const getAllStudents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      currentClass,
      isActive
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (currentClass) {
      filter.currentClass = currentClass;
    }

    if (isActive !== undefined) {
      if (!["true", "false"].includes(isActive)) {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false"
        });
      }

      filter.isActive = isActive === "true";
    }

    if (search) {
      const searchRegex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { admissionNumber: searchRegex }
      ];
    }

    const skip = (pageNumber - 1) * limitNumber;

    const students = await Student.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    const totalStudents = await Student.countDocuments(filter);

    return res.status(200).json({
      success: true,
      message: "Students retrieved successfully",
      data: students,
      pagination: {
        totalStudents,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalStudents / limitNumber),
        pageSize: limitNumber
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get a single student by ID
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    // Find student
    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student retrieved successfully",
      data: student
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update student details
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // Only allow these fields to be updated
    const allowedFields = [
      "firstName",
      "lastName",
      "otherNames",
      "gender",
      "dateOfBirth",
      "guardianName",
      "guardianPhone",
      "guardianEmail"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update"
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: updatedStudent
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Deactivate a student
const deactivateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (!student.isActive) {
      return res.status(400).json({
        success: false,
        message: "Student is already inactive"
      });
    }

    student.isActive = false;
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student deactivated successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Reactivate a student
const reactivateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (student.isActive) {
      return res.status(400).json({
        success: false,
        message: "Student is already active"
      });
    }

    student.isActive = true;
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student reactivated successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Promote a student to the next class
const promoteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { newClass, academicSession } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    if (!newClass || !academicSession) {
      return res.status(400).json({
        success: false,
        message: "New class and academic session are required"
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (!student.isActive) {
      return res.status(400).json({
        success: false,
        message: "Inactive students cannot be promoted"
      });
    }

    if (student.currentClass === newClass) {
      return res.status(400).json({
        success: false,
        message: "Student is already in this class"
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

    if (!validClasses.includes(newClass)) {
      return res.status(400).json({
        success: false,
        message: "Invalid class selected"
      });
    }

    const currentHistory = student.classHistory[student.classHistory.length - 1];

    if (currentHistory) {
      currentHistory.endDate = new Date();
    }

    student.currentClass = newClass;

    student.classHistory.push({
      className: newClass,
      academicSession,
      startDate: new Date()
    });

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student promoted successfully",
      data: student
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Student promotion failed"
    });
  }
};

// Update student photo
const updateStudentPhoto = async (req, res) => {
  let newPhotoPublicId;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a student photo"
      });
    }

    newPhotoPublicId = req.file.filename;

    const oldPhotoPublicId = student.studentPhoto.publicId;

    student.studentPhoto = {
      url: req.file.path,
      publicId: newPhotoPublicId
    };

    await student.save();

    // Delete the old photo after the new one is saved
    if (oldPhotoPublicId) {
      await cloudinary.uploader.destroy(oldPhotoPublicId);
    }

    return res.status(200).json({
      success: true,
      message: "Student photo updated successfully",
      data: {
        studentId: student._id,
        studentPhoto: student.studentPhoto
      }
    });

  } catch (error) {
    if (newPhotoPublicId) {
      await cloudinary.uploader.destroy(newPhotoPublicId).catch(() => {});
    }

    console.error("Photo update error:", error);

    return res.status(500).json({
      success: false,
      message: "Student photo update failed"
    });
  }
};
// Get all guardians linked to a student
const getStudentGuardians = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(id)
      .populate("guardians");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student guardians retrieved successfully",
      totalGuardians: student.guardians.length,
      data: student.guardians
    });

  } catch (error) {
    console.error("Get student guardians error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve student guardians"
    });
  }
};


module.exports = { 
    registerStudent, 
    getAllStudents, 
    getStudentById ,
    updateStudent,
    deactivateStudent,
    reactivateStudent,
    promoteStudent,
    updateStudentPhoto,
    getStudentGuardians
};
