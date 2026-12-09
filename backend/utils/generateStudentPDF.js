// const PDFDocument = require("pdfkit");

// const generateStudentPDF = (student) => {
//   return new Promise((resolve, reject) => {
//     try {
//       const doc = new PDFDocument({
//         size: "A4",
//         margin: 50
//       });

//       const chunks = [];

//       doc.on("data", (chunk) => chunks.push(chunk));

//       doc.on("end", () => {
//         resolve(Buffer.concat(chunks));
//       });

//       doc.on("error", reject);

//       // School heading
//       doc
//         .fontSize(22)
//         .text("FOURTEB SCHOOL", { align: "center" });

//       doc.moveDown();

//       doc
//         .fontSize(16)
//         .text("STUDENT RECORD", { align: "center" });

//       doc.moveDown(2);

//       // Student information
//       doc.fontSize(12);

//       doc.text(`Admission Number: ${student.admissionNumber}`);
//       doc.moveDown();

//       doc.text(`Full Name: ${student.firstName} ${student.lastName}`);
//       doc.moveDown();

//       doc.text(`Other Names: ${student.otherNames || "N/A"}`);
//       doc.moveDown();

//       doc.text(`Gender: ${student.gender}`);
//       doc.moveDown();

//       doc.text(
//         `Date of Birth: ${new Date(student.dateOfBirth).toDateString()}`
//       );
//       doc.moveDown();

//       doc.text(`Current Class: ${student.currentClass}`);
//       doc.moveDown();

//       doc.text(`Guardian Name: ${student.guardianName}`);
//       doc.moveDown();

//       doc.text(`Guardian Phone: ${student.guardianPhone}`);
//       doc.moveDown();

//       doc.text(`Guardian Email: ${student.guardianEmail || "N/A"}`);

//       doc.moveDown(2);

//       // Class history
//       doc.fontSize(14).text("CLASS HISTORY");
//       doc.moveDown();

//       doc.fontSize(11);

//       student.classHistory.forEach((history, index) => {
//         doc.text(
//           `${index + 1}. ${history.className} - ${history.academicSession}`
//         );
//       });

//       doc.moveDown(2);

//       doc
//         .fontSize(10)
//         .text("Official FOURTEB School Student Record", {
//           align: "center"
//         });

//       doc.end();

//     } catch (error) {
//       reject(error);
//     }
//   });
// };

const PDFDocument = require("pdfkit");

const generateStudentPDF = async (student) => {
  let photoBuffer = null;

  // Student photos are stored on Cloudinary. Fetch the image so it can be
  // embedded in the PDF rather than merely linking to the online photo.
  if (student.studentPhoto && student.studentPhoto.url) {
    try {
      const photoUrl = new URL(student.studentPhoto.url);
      if (photoUrl.protocol === "https:" && photoUrl.hostname.endsWith("cloudinary.com")) {
        const response = await fetch(photoUrl, { signal: AbortSignal.timeout(12000) });
        if (response.ok) {
          const contentType = response.headers.get("content-type") || "";
          if (contentType.startsWith("image/jpeg") || contentType.startsWith("image/png")) {
            photoBuffer = Buffer.from(await response.arrayBuffer());
          }
        }
      }
    } catch (error) {
      console.warn("Student photo could not be embedded in PDF:", error.message);
    }
  }

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const leftX = 50;
      const photoX = 430;
      const detailsTop = 145;

      doc.fontSize(22).fillColor("#176344").text("FOURTEB MODEL NURSERY AND PRIMARY SCHOOL", { align: "center" });
      doc.moveDown(0.5);
      doc.fontSize(15).fillColor("#26372c").text("STUDENT RECORD", { align: "center" });
      doc.moveDown(1.5);

      // Photo is positioned on the right-hand side of the student details.
      if (photoBuffer) {
        try {
          doc.image(photoBuffer, photoX, detailsTop, {
            fit: [115, 140],
            align: "center",
            valign: "center"
          });
          doc.rect(photoX, detailsTop, 115, 140).strokeColor("#d9e6dd").stroke();
        } catch (error) {
          console.warn("Student photo format could not be embedded:", error.message);
        }
      }

      const details = [
        ["Admission Number", student.admissionNumber],
        ["Full Name", [student.firstName, student.otherNames, student.lastName].filter(Boolean).join(" ")],
        ["Gender", student.gender],
        ["Date of Birth", student.dateOfBirth ? new Date(student.dateOfBirth).toDateString() : "N/A"],
        ["Current Class", student.currentClass],
        ["Guardian Name", student.guardianName],
        ["Guardian Phone", student.guardianPhone],
        ["Guardian Email", student.guardianEmail || "N/A"]
      ];

      let y = detailsTop;
      doc.fontSize(10);
      for (const [label, value] of details) {
        doc.font("Helvetica-Bold").fillColor("#526258").text(`${label}:`, leftX, y, { width: 350 });
        doc.font("Helvetica").fillColor("#202d25").text(String(value || "N/A"), leftX, y + 14, { width: 350 });
        y += 42;
      }

      doc.y = Math.max(y + 12, detailsTop + 160);
      doc.moveDown(0.5);
      doc.font("Helvetica-Bold").fontSize(13).fillColor("#176344").text("CLASS HISTORY");
      doc.moveDown(0.5);
      doc.font("Helvetica").fontSize(10).fillColor("#26372c");

      const history = Array.isArray(student.classHistory) ? student.classHistory : [];
      if (history.length) {
        history.forEach((item, index) => {
          doc.text(`${index + 1}. ${item.className || "N/A"} - ${item.academicSession || "N/A"}`);
        });
      } else {
        doc.text("No class history available.");
      }

      doc.moveDown(2);
      doc.fontSize(9).fillColor("#7b8980").text("Official FOURTEB School Student Record", { align: "center" });
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};




module.exports = generateStudentPDF;