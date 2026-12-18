const studentModel = require("../models/studentModel");
const uploadToCloudinary = require("../config/uploadToCloudinary");
const crypto = require("crypto");
const {sendVerificationEmail, sendPasswordResetEmail} = require("../config/mailer");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

async function registerStudent(req, res, next) {
  try {
    const { name, email, password, course } = req.body;

    const isAlreadyExisted = await studentModel.findOne({ email });

    if (isAlreadyExisted) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Profile image is required",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Upload profile image to Cloudinary
    const imageResult = await uploadToCloudinary(req.file.buffer);

    // Generate random verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // Hash the verification token
    const verificationTokenHash = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    // Token expires after 15 minutes
    const verificationTokenExpires = Date.now() + 15 * 60 * 1000;

    // Create student
    const student = await studentModel.create({
      name,
      email,
      password: hashedPassword,
      course,
      profileImage: imageResult.secure_url,
      role: "student",

      isVerified: false,
      verificationTokenHash,
      verificationTokenExpires,
    });

    // Send verification email
    await sendVerificationEmail(student, verificationToken);

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        course: student.course,
        profileImage: student.profileImage,
        isVerified: student.isVerified,
      },
    });
  } catch (err) {
    console.error("Registration Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function verifyEmail(req, res) {
  try {
    // Get original token from URL
    const { token } = req.params;

    // Hash the received token
    const verificationTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find student using token hash and expiry
    const student = await studentModel.findOne({
      verificationTokenHash,
      verificationTokenExpires: { $gt: Date.now() },
    });

    // Reject invalid or expired tokens
    if (!student) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification token",
      });
    }

    // Verify email
    student.isVerified = true;

    // Clear token fields
    student.verificationTokenHash = null;
    student.verificationTokenExpires = null;

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (err) {
    console.error("Email Verification Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function loginStudent(req, res) {
  try {
    const { email, password } = req.body;

    const student = await studentModel.findOne({ email });

    if (!student) {
      return res
        .status(401)
        .json({ success: false, message: "invalid email or password" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, student.password);

    if (!isPasswordCorrect) {
      return res
        .status(401)
        .json({ success: false, message: "invalid email or password" });
    }

    if (student.role === "student" && !student.isVerified) {
      return res
        .status(403)
        .json({
          success: "false",
          message: "Kindly verify your email before login",
        });
    }

    const token = jwt.sign(
      { id: student._id, role: student.role },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    res.status(200).json({
      success: true,
      message: "Login Successfully",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        course: student.course,
        profileImage: student.profileImage,
        role: student.role,
      },
    });
  } catch (err) {
    console.log("Something went wrong", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}


async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    // Find student using email
    const student = await studentModel.findOne({
      email: email.toLowerCase().trim(),
    });

    // Generate a reset token only if account exists
    if (student) {

      const resetToken = crypto
        .randomBytes(32)
        .toString("hex");

      // Hash the reset token
      const passwordResetTokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      // Set 15-minute expiry
      const passwordResetTokenExpires =
        Date.now() + 15 * 60 * 1000;

      // Save hashed token and expiry
      student.passwordResetTokenHash =
        passwordResetTokenHash;

      student.passwordResetTokenExpires =
        passwordResetTokenExpires;

      await student.save();

      // Send reset email
      try {
        await sendPasswordResetEmail(student, resetToken);
      } catch (emailError) {
        console.error("Password reset email failed:", emailError);
      }
    }

    // Same response whether account exists or not
    return res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a password reset link has been sent.",
    });

  } catch (err) {
    console.error("Forgot Password Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function resetPassword(req, res) {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    // Validate new password
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // Hash the received reset token
    const passwordResetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find student using token hash and expiry
    const student = await studentModel.findOne({
      passwordResetTokenHash,
      passwordResetTokenExpires: { $gt: Date.now() },
    });

    // Reject invalid or expired tokens
    if (!student) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    student.password = hashedPassword;

    // Clear reset token fields
    student.passwordResetTokenHash = null;
    student.passwordResetTokenExpires = null;

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });

  } catch (err) {
    console.error("Reset Password Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}


module.exports = { registerStudent, verifyEmail, loginStudent, forgotPassword, resetPassword };
