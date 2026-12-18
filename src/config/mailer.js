
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Existing welcome email
async function sendWelcomeEmail(student) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: student.email,
    subject: "Welcome to Student Portal",
    html: `
      <h2>Welcome, ${student.name}!</h2>
      <p>Your student account has been created successfully.</p>
      <p><strong>Course:</strong> ${student.course}</p>
    `,
  });
}

// New email verification function
async function sendVerificationEmail(student, token) {

  const verificationLink =
    `${process.env.API_BASE_URL}/api/auth/verify/${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: student.email,
    subject: "Verify Your Email Address",
    html: `
      <h2>Hello ${student.name}!</h2>

      <p>Thank you for registering with Student Portal.</p>

      <p>Please click the link below to verify your email address:</p>

      <a href="${verificationLink}">
        Verify My Email
      </a>

      <p>This link will expire in 15 minutes.</p>

      <p>If you did not create this account, please ignore this email.</p>
    `,
  });
}


async function sendPasswordResetEmail(student, token) {

  const resetLink =
    `${process.env.API_BASE_URL}/api/auth/reset-password/${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: student.email,
    subject: "Reset Your Password",

    html: `
      <h2>Hello ${student.name}!</h2>

      <p>We received a request to reset your password.</p>

      <p>Click the link below to create a new password:</p>

      <a href="${resetLink}">
        Reset My Password
      </a>

      <p>This link will expire in 15 minutes.</p>

      <p>If you did not request a password reset, please ignore this email.</p>
    `,
  });
}


module.exports = {
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail
};
