const nodemailer = require("nodemailer");
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = require("../config/env");

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: parseInt(SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

async function sendMail(to, subject, html) {
  try {
    await transporter.sendMail({
      from: `"Vishwa Geeta Pratishthan" <${SMTP_USER}>`,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("SMTP error:", err.message);
    throw new Error("Failed to send email. Please try again later.");
  }
}

module.exports = { sendMail };
