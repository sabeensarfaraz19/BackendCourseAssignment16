const express = require("express");
const router = express.Router();

const { authenticateStudent } = require("../middlewares/auth.middleware");
const adminController = require("../controllers/admin.controller");
const { authorizeRoles } = require("../middlewares/role.middleware");

router.get(
  "/students",
  authenticateStudent,
  authorizeRoles("admin"),
  adminController.getAllStudents,
);

router.delete(
  "/student:id",
  authenticateStudent,
  authorizeRoles("admin"),
  adminController.deleteStudent,
);

module.exports = router;
