"use strict";

const PDFDocument = require("pdfkit");
const { PassThrough } = require("stream");

/**
 * Generate a certificate PDF in memory.
 *
 * @param {object} result      - { obtained_marks, total_marks, percentage, is_passed }
 * @param {object} user        - { name, email }
 * @param {object} exam        - { title }
 * @param {object} certificate - { certificate_number, issued_at }
 * @returns {Promise<Buffer>}  PDF bytes (nothing written to disk)
 */
function generateCertificatePDF(result, user, exam, certificate) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 60,
    });
    const chunks = [];
    const passThrough = new PassThrough();

    passThrough.on("data", (chunk) => chunks.push(chunk));
    passThrough.on("end", () => resolve(Buffer.concat(chunks)));
    passThrough.on("error", reject);

    doc.pipe(passThrough);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margin = 60;

    // Border
    doc
      .rect(margin / 2, margin / 2, pageWidth - margin, pageHeight - margin)
      .lineWidth(3)
      .strokeColor("#2c3e50")
      .stroke();

    doc
      .rect(
        margin / 2 + 6,
        margin / 2 + 6,
        pageWidth - margin - 12,
        pageHeight - margin - 12,
      )
      .lineWidth(1)
      .strokeColor("#7f8c8d")
      .stroke();

    // Title
    doc
      .font("Helvetica-Bold")
      .fontSize(36)
      .fillColor("#2c3e50")
      .text("Certificate of Achievement", margin, 90, { align: "center" });

    // Divider
    doc
      .moveTo(margin + 40, 145)
      .lineTo(pageWidth - margin - 40, 145)
      .lineWidth(1.5)
      .strokeColor("#bdc3c7")
      .stroke();

    // "This is to certify that"
    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#555")
      .text("This is to certify that", margin, 165, { align: "center" });

    // Student name
    doc
      .font("Helvetica-Bold")
      .fontSize(28)
      .fillColor("#1a252f")
      .text(user.name || "Student", margin, 190, { align: "center" });

    // "has successfully completed"
    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#555")
      .text("has successfully completed", margin, 235, { align: "center" });

    // Exam title
    doc
      .font("Helvetica-BoldOblique")
      .fontSize(20)
      .fillColor("#2980b9")
      .text(exam.title || "Examination", margin, 258, { align: "center" });

    // Score
    const scoreText = `Score: ${parseFloat(result.percentage).toFixed(2)}%  (${result.obtained_marks} / ${result.total_marks} marks)`;
    doc
      .font("Helvetica")
      .fontSize(13)
      .fillColor("#555")
      .text(scoreText, margin, 300, { align: "center" });

    // Date
    const issuedDate = certificate.issued_at
      ? new Date(certificate.issued_at).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "N/A";

    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#555")
      .text(`Date of Completion: ${issuedDate}`, margin, 330, {
        align: "center",
      });

    // Certificate number
    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#888")
      .text(`Certificate No: ${certificate.certificate_number}`, margin, 360, {
        align: "center",
      });

    doc.end();
  });
}

module.exports = { generateCertificatePDF };
