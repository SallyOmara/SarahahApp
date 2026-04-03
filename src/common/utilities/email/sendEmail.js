import nodemailer from "nodemailer";
import { env } from "../../../../config/env.service.js";

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: env.SMTPuser,
    pass: env.SMTPpass,
  },
});

export const sendEmail = async ({ to, subject, html }) => {
  const info = await transporter.sendMail({
    from: `"SarahahApp" <${env.SMTPuser}>`,
    to,
    subject,
    html,
  });
  console.log("Email sent successfully!", info.messageId);
};
