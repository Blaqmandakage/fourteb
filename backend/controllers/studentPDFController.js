
const Student = require("../models/Student");
const cloudinary = require("../config/cloudinary");
const generateStudentPDF = require("../utils/generateStudentPDF");

const { Readable } = require("stream");

const generateStudentPDFRecord = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // Generate the PDF as a Buffer
    const pdfBuffer = await generateStudentPDF(student);

    // Upload the PDF to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "fourteb/student-records",
          resource_type: "raw",
          public_id: `student-${student.admissionNumber}`,
          format: "pdf",
          overwrite: true
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );

      Readable.from(pdfBuffer).pipe(uploadStream);
    });

    // Save PDF details in MongoDB
    student.studentPDF = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      generatedAt: new Date()
    };

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student PDF generated and saved successfully",
      data: {
        admissionNumber: student.admissionNumber,
        pdfUrl: student.studentPDF.url,
        generatedAt: student.studentPDF.generatedAt
      }
    });

  } catch (error) {
    console.error("Student PDF error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate student PDF"
    });
  }
};

// Download the generated student PDF

const downloadStudentPDF = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (!student.studentPDF || !student.studentPDF.url) {
      return res.status(404).json({
        success: false,
        message: "Student PDF has not been generated yet"
      });
    }

    return res.redirect(student.studentPDF.url);

  } catch (error) {
    console.error("PDF download error:", error);

    return res.status(500).json({
      success: false,
      message: "Student PDF download failed"
    });
  }
};



module.exports = {
  generateStudentPDFRecord,
  downloadStudentPDF
};
