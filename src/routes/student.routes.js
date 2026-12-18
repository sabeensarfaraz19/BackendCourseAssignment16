const express = require("express");
const router = express.Router();

const { authenticateStudent } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/uploadMiddleware");
const studentController = require("../controllers/student.controller");

router.get(
    "/profile",
    authenticateStudent,
    studentController.getStudentProfile
);

router.patch(
    "/profile-image",
    authenticateStudent,
    upload.single("profileImage"),
    studentController.updateStudentProfile
);

module.exports = router;
