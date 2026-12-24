const nodemailer = require("nodemailer");

const createTransport = () => {
  if (process.env.NODE_ENV === "test" || process.env.EMAIL_TRANSPORT === "json") {
    return nodemailer.createTransport({ jsonTransport: true });
  }
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransport();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject,
    html,
    text,
  });

  if (process.env.NODE_ENV === "test" || process.env.EMAIL_TRANSPORT === "json") {
    console.log(`[email:json] to=${to} subject=${subject}\n${text || ""}`);
  }
  return info;
};

module.exports = sendEmail;
