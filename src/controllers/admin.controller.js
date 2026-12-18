const studentModel = require("../models/studentModel");

async function getAllStudents(req, res) {
  try {
    const students = await studentModel.find().select("-password");

    if (!students) {
      return res
        .status(404)
        .json({ success: false, message: "Students are not registered yet." });
    }

    res.status(200).json({
      success: true,
      message: "Students Fetched Successfully",
      totalStudents: studentModel.length + 1,
      students,
    });
  } catch (err) {
    console.log("Students fetching error", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function deleteStudent(req, res) {
  try {
    const studentId = req.params.id;
    const student = await studentModel.findByByIdAndDelete(studentId);

    if (!student) {
      return res
        .status(404)
        .json({ success: false, message: "Student Not Found" });
    }

    res.status(200).json({success: true, message: "Student Successfully Deleted"})
  } catch (err) {
    console.log("Student cant be deleted", err);
    return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    
  }
}

module.exports = {getAllStudents, deleteStudent};
