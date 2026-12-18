const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 2,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: true,
    minlength: 8,
  },

  course: {
    type: String,
    required: true,
    trim: true,
  },

  profileImage: {
    type: String,
    default: "",
  },

  role: {
    type: String,
    enum: ["student", "admin"],
    default: "student",
  },

  isVerified: {
    type: Boolean,
    default: false,
  },

  verificationTokenHash: {
    type: String,
    default: null,
  },

  verificationTokenExpires: {
    type: Date,
    default: null,
  },

  passwordResetTokenHash: {
    type: String,
    default: null,
  },

  passwordResetTokenExpires: {
    type: Date,
    default: null,
  }

}, { timestamps: true });

const studentModel = mongoose.model("students", studentSchema);

module.exports = studentModel;
