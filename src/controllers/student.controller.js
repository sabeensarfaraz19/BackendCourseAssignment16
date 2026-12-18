const studentModel = require("../models/studentModel");
const uploadToCloudinary = require("../config/uploadToCloudinary");

async function getStudentProfile(req, res) {
  try {
    const studentId = req.user.id;

    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(401).json({
        success: true,
        message: "Student Not Found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      student,
    });
  } catch (err) {
    console.log("Something Went Wrong", err);
    res.status(401).json({ message: "Server Error" });
  }
}

async function updateStudentProfile(req, res) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Image not found" });
    }

    const studentId = req.user.id;

    const imageResult = await uploadToCloudinary(req.file.buffer);

    const student = await studentModel.findByIdAndUpdate(
      studentId,
      { profileImage: imageResult.secure_url },
      { new: true },
    );

    if (!student) {
      return res
        .status(404)
        .json({ success: false, message: "Student Not Found" });
    }

    res.status(200).json({
      success: true,
      message: "Successfully Updated",
      profileImage: student.profileImage,
    });
  } catch (err) {
    console.log("Profile Image Error", err);

    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
}

module.exports = { updateStudentProfile, getStudentProfile };
