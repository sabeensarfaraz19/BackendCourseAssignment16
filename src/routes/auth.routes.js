const express = require("express");
const authControllers = require("../controllers/auth.controller");
const {
  validationRegistration,
} = require("../middlewares/validationMiddleware");
const upload = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post(
  "/register",
  upload.single("profileImage"),
  validationRegistration,
  authControllers.registerStudent,
);

router.get("/verify:token", authControllers.verifyEmail);
router.post("/login", authControllers.loginStudent);
router.post("/forgot-password", authControllers.forgotPassword);
router.post("/reset-password:token", authControllers.resetPassword)

module.exports = router;
