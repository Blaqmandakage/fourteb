const mongoose = require("mongoose");
const User = require("../models/user");
const hashPassword = require("../utils/hashPassword");

// @desc Create a new staff member
// @route POST /fourteb/school/staff
// @access Admin only

const createStaff = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      role
    } = req.body;

    // Check required fields
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !role
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    // Check if staff already exists
    const existingStaff = await User.findOne({ email });

    if (existingStaff) {
      return res.status(409).json({
        success: false,
        message: "Staff already exists"
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create staff
    const staff = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      role
    });

    return res.status(201).json({
      success: true,
      message: "Staff created successfully",
      data: {
        id: staff._id,
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        phone: staff.phone,
        role: staff.role
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc Get all staff members with pagination, search, and filter
// @route GET /fourteb/school/staff
// @access Admin only
const getAllStaff = async (req, res) => {
  try {
    // Pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      100
    );

    const skip = (page - 1) * limit;

    // Search and filter
    const filter = {};

    if (req.query.search) {
      const search = req.query.search.trim();

      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    if (req.query.role) {
      filter.role = req.query.role;
    }

    if (req.query.isActive !== undefined) {
      if (!["true", "false"].includes(req.query.isActive)) {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false"
        });
      }

      filter.isActive = req.query.isActive === "true";
    }

    // Get staff records
    const staff = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalStaff = await User.countDocuments(filter);

    return res.status(200).json({
      success: true,
      message: "Staff retrieved successfully",
      data: staff,
      pagination: {
        totalStaff,
        currentPage: page,
        totalPages: Math.ceil(totalStaff / limit),
        limit
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc Update a staff member
// @route PUT /fourteb/school/staff/:id
// @access Admin only
const updateStaff = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, isActive } = req.body;

    const staff = await User.findById(req.params.id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    const updateData = {};

    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;
    if (isActive !== undefined) updateData.isActive = isActive;

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();

      const existingEmail = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: staff._id }
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email is already in use"
        });
      }

      updateData.email = normalizedEmail;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update"
      });
    }

    const updatedStaff = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Staff updated successfully",
      data: updatedStaff
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// @desc Get a staff member by ID
// @route GET /fourteb/school/staff/:id
// @access Admin only

const getStaffById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID"
      });
    }

    const staff = await User.findById(id).select("-password");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Staff retrieved successfully",
      data: staff
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// @desc Deactivate a staff member
// @route PUT /fourteb/school/staff/:id/deactivate
// @access Admin only
const deactivateStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID"
      });
    }

    const staff = await User.findById(id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    if (staff.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be deactivated through this endpoint"
      });
    }

    if (!staff.isActive) {
      return res.status(400).json({
        success: false,
        message: "Staff member is already inactive"
      });
    }

    staff.isActive = false;
    await staff.save();

    return res.status(200).json({
      success: true,
      message: "Staff account deactivated successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// @desc Reactivate a staff member
// @route PUT /fourteb/school/staff/:id/reactivate
// @access Admin only

const reactivateStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID"
      });
    }

    const staff = await User.findById(id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    if (staff.isActive) {
      return res.status(400).json({
        success: false,
        message: "Staff account is already active"
      });
    }

    staff.isActive = true;
    await staff.save();

    return res.status(200).json({
      success: true,
      message: "Staff account reactivated successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createStaff,
  getAllStaff,
  updateStaff,
  getStaffById,
  deactivateStaff,
  reactivateStaff
};
