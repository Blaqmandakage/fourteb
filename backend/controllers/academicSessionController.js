const AcademicSession = require("../models/academicSession");

const createAcademicSession = async (req, res) => {
  try {
    const { name, startDate, endDate } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Name, start date and end date are required"
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid start date or end date"
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date"
      });
    }

    const existingSession = await AcademicSession.findOne({ name });

    if (existingSession) {
      return res.status(409).json({
        success: false,
        message: "Academic session already exists"
      });
    }

    const academicSession = await AcademicSession.create({
      name,
      startDate: start,
      endDate: end
    });

    return res.status(201).json({
      success: true,
      message: "Academic session created successfully",
      data: academicSession
    });

  } catch (error) {
    console.error("Create academic session error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create academic session"
    });
  }
};

const getAllAcademicSessions = async (req, res) => {
  try {
    const academicSessions = await AcademicSession.find()
      .sort({ startDate: -1 });

    return res.status(200).json({
      success: true,
      message: "Academic sessions retrieved successfully",
      total: academicSessions.length,
      data: academicSessions
    });

  } catch (error) {
    console.error("Get academic sessions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve academic sessions"
    });
  }
};

const getAcademicSessionById = async (req, res) => {
  try {
    const { id } = req.params;

    const academicSession = await AcademicSession.findById(id);

    if (!academicSession) {
      return res.status(404).json({
        success: false,
        message: "Academic session not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Academic session retrieved successfully",
      data: academicSession
    });

  } catch (error) {
    console.error("Get academic session by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve academic session"
    });
  }
};

const updateAcademicSession = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, startDate, endDate } = req.body;

    const academicSession = await AcademicSession.findById(id);

    if (!academicSession) {
      return res.status(404).json({
        success: false,
        message: "Academic session not found"
      });
    }

    if (name !== undefined) academicSession.name = name;
    if (startDate !== undefined) academicSession.startDate = startDate;
    if (endDate !== undefined) academicSession.endDate = endDate;

    if (academicSession.startDate >= academicSession.endDate) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date"
      });
    }

    await academicSession.save();

    return res.status(200).json({
      success: true,
      message: "Academic session updated successfully",
      data: academicSession
    });

  } catch (error) {
    console.error("Update academic session error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update academic session"
    });
  }
};

const setCurrentAcademicSession = async (req, res) => {
  try {
    const { id } = req.params;

    const academicSession = await AcademicSession.findById(id);

    if (!academicSession) {
      return res.status(404).json({
        success: false,
        message: "Academic session not found"
      });
    }

    // Remove current status from all sessions
    await AcademicSession.updateMany(
      {},
      { isCurrent: false }
    );

    // Set the selected session as current
    academicSession.isCurrent = true;
    await academicSession.save();

    return res.status(200).json({
      success: true,
      message: "Current academic session updated successfully",
      data: academicSession
    });

  } catch (error) {
    console.error("Set current academic session error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to set current academic session"
    });
  }
};

const deactivateAcademicSession = async (req, res) => {
  try {
    const { id } = req.params;

    const academicSession = await AcademicSession.findById(id);

    if (!academicSession) {
      return res.status(404).json({
        success: false,
        message: "Academic session not found"
      });
    }

    if (academicSession.isCurrent) {
      return res.status(400).json({
        success: false,
        message: "Cannot deactivate the current academic session"
      });
    }

    academicSession.isActive = false;

    await academicSession.save();

    return res.status(200).json({
      success: true,
      message: "Academic session deactivated successfully",
      data: academicSession
    });

  } catch (error) {
    console.error("Deactivate academic session error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate academic session"
    });
  }
};
const reactivateAcademicSession = async (req, res) => {
  try {
    const { id } = req.params;

    const academicSession = await AcademicSession.findById(id);

    if (!academicSession) {
      return res.status(404).json({
        success: false,
        message: "Academic session not found"
      });
    }

    academicSession.isActive = true;

    await academicSession.save();

    return res.status(200).json({
      success: true,
      message: "Academic session reactivated successfully",
      data: academicSession
    });

  } catch (error) {
    console.error("Reactivate academic session error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reactivate academic session"
    });
  }
};

module.exports = { 
    createAcademicSession,
    getAllAcademicSessions,
    getAcademicSessionById,
    updateAcademicSession,
    setCurrentAcademicSession,
    deactivateAcademicSession,
    reactivateAcademicSession
};