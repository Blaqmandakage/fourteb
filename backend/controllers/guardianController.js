const Student = require("../models/Student");
const mongoose = require("mongoose");
const Guardian = require("../models/guardian");

const createGuardian = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      email,
      address,
      relationship
    } = req.body;

    if (!firstName || !lastName || !phone || !relationship) {
      return res.status(400).json({
        success: false,
        message: "First name, last name, phone and relationship are required"
      });
    }

    const guardian = await Guardian.create({
      firstName,
      lastName,
      phone,
      email,
      address,
      relationship
    });

    return res.status(201).json({
      success: true,
      message: "Guardian registered successfully",
      data: guardian
    });

  } catch (error) {
    console.error("Guardian registration error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Guardian registration failed"
    });
  }
};

// Get all guardians
const getAllGuardians = async (req, res) => {
  try {
    const guardians = await Guardian.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Guardians retrieved successfully",
      totalGuardians: guardians.length,
      data: guardians
    });

  } catch (error) {
    console.error("Get guardians error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve guardians"
    });
  }
};

// Get guardian by ID
const getGuardianById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid guardian ID"
      });
    }

    const guardian = await Guardian.findById(id);

    if (!guardian) {
      return res.status(404).json({
        success: false,
        message: "Guardian not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Guardian retrieved successfully",
      data: guardian
    });

  } catch (error) {
    console.error("Get guardian error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve guardian"
    });
  }
};

// Update guardian by ID
const updateGuardian = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid guardian ID"
      });
    }

    const allowedFields = [
      "firstName",
      "lastName",
      "phone",
      "email",
      "address",
      "relationship"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update"
      });
    }

    const guardian = await Guardian.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!guardian) {
      return res.status(404).json({
        success: false,
        message: "Guardian not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Guardian updated successfully",
      data: guardian
    });

  } catch (error) {
    console.error("Guardian update error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Guardian update failed"
    });
  }
};

//deactivate guardian by ID
const deactivateGuardian = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid guardian ID"
      });
    }

    const guardian = await Guardian.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!guardian) {
      return res.status(404).json({
        success: false,
        message: "Guardian not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Guardian deactivated successfully",
      data: guardian
    });

  } catch (error) {
    console.error("Guardian deactivation error:", error);

    return res.status(500).json({
      success: false,
      message: "Guardian deactivation failed"
    });
  }
};
//reactivate guardian by ID
const reactivateGuardian = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid guardian ID"
      });
    }

    const guardian = await Guardian.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    );

    if (!guardian) {
      return res.status(404).json({
        success: false,
        message: "Guardian not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Guardian reactivated successfully",
      data: guardian
    });
  } catch (error) {
    console.error("Guardian reactivation error:", error);

    return res.status(500).json({
      success: false,
      message: "Guardian reactivation failed"
    });
  }
};
// Link guardian to student

const linkGuardianToStudent = async (req, res) => {
  try {
    const { studentId, guardianId } = req.body;


console.log("Request body:", req.body);
console.log("Student ID:", studentId);
console.log("Guardian ID:", guardianId);
console.log("Student valid:", mongoose.Types.ObjectId.isValid(studentId));
console.log("Guardian valid:", mongoose.Types.ObjectId.isValid(guardianId));

    if (
      !mongoose.Types.ObjectId.isValid(studentId) ||
      !mongoose.Types.ObjectId.isValid(guardianId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student or guardian ID"
      });
    }

    const student = await Student.findById(studentId);
    const guardian = await Guardian.findById(guardianId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (!guardian || !guardian.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active guardian not found"
      });
    }

    const alreadyLinked = student.guardians.some(
      id => id.toString() === guardianId
    );

    if (alreadyLinked) {
      return res.status(409).json({
        success: false,
        message: "Guardian is already linked to this student"
      });
    }

    student.guardians.push(guardianId);
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Guardian linked to student successfully",
      data: student
    });
  } catch (error) {
    console.error("Guardian linking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to link guardian to student"
    });
  }
};
// Unlink guardian from student
const unlinkGuardianFromStudent = async (req, res) => {
  try {
    const { studentId, guardianId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(studentId) ||
      !mongoose.Types.ObjectId.isValid(guardianId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student or guardian ID"
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const isLinked = student.guardians.some(
      id => id.toString() === guardianId
    );

    if (!isLinked) {
      return res.status(404).json({
        success: false,
        message: "Guardian is not linked to this student"
      });
    }

    student.guardians = student.guardians.filter(
      id => id.toString() !== guardianId
    );

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Guardian unlinked from student successfully",
      data: student
    });

  } catch (error) {
    console.error("Guardian unlinking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to unlink guardian from student"
    });
  }
};

// Get all students linked to a guardian
const getGuardianStudents = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid guardian ID"
      });
    }

    const guardian = await Guardian.findById(id);

    if (!guardian) {
      return res.status(404).json({
        success: false,
        message: "Guardian not found"
      });
    }

    const students = await Student.find({
      guardians: id
    }).select("-__v");

    return res.status(200).json({
      success: true,
      message: "Guardian's students retrieved successfully",
      totalStudents: students.length,
      data: students
    });

  } catch (error) {
    console.error("Get guardian students error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve guardian's students"
    });
  }
};

module.exports = {
  createGuardian,
  getAllGuardians,
    getGuardianById,
    updateGuardian,
    deactivateGuardian,
  reactivateGuardian,
  linkGuardianToStudent,
  unlinkGuardianFromStudent,
  getGuardianStudents
};
