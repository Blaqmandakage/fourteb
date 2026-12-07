const PDFDocument = require("pdfkit");

const generateStudentPDF = (student) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 50
      });

      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));

      doc.on("end", () => {
        resolve(Buffer.concat(chunks));
      });

      doc.on("error", reject);

      // School heading
      doc
        .fontSize(22)
        .text("FOURTEB SCHOOL", { align: "center" });

      doc.moveDown();

      doc
        .fontSize(16)
        .text("STUDENT RECORD", { align: "center" });

      doc.moveDown(2);

      // Student information
      doc.fontSize(12);

      doc.text(`Admission Number: ${student.admissionNumber}`);
      doc.moveDown();

      doc.text(`Full Name: ${student.firstName} ${student.lastName}`);
      doc.moveDown();

      doc.text(`Other Names: ${student.otherNames || "N/A"}`);
      doc.moveDown();

      doc.text(`Gender: ${student.gender}`);
      doc.moveDown();

      doc.text(
        `Date of Birth: ${new Date(student.dateOfBirth).toDateString()}`
      );
      doc.moveDown();

      doc.text(`Current Class: ${student.currentClass}`);
      doc.moveDown();

      doc.text(`Guardian Name: ${student.guardianName}`);
      doc.moveDown();

      doc.text(`Guardian Phone: ${student.guardianPhone}`);
      doc.moveDown();

      doc.text(`Guardian Email: ${student.guardianEmail || "N/A"}`);

      doc.moveDown(2);

      // Class history
      doc.fontSize(14).text("CLASS HISTORY");
      doc.moveDown();

      doc.fontSize(11);

      student.classHistory.forEach((history, index) => {
        doc.text(
          `${index + 1}. ${history.className} - ${history.academicSession}`
        );
      });

      doc.moveDown(2);

      doc
        .fontSize(10)
        .text("Official FOURTEB School Student Record", {
          align: "center"
        });

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};

module.exports = generateStudentPDF;