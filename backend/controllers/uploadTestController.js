const uploadTest = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a student photo"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student photo uploaded successfully",
      data: {
        imageUrl: req.file.path,
        publicId: req.file.filename
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = uploadTest;