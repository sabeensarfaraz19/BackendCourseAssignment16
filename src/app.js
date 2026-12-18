const express = require("express");
const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");
const adminRoutes = require("./routes/admin.routes");
const { uploadErrorHandler } = require("./middlewares/errorMiddlewares");

const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:3000",
  }),
);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    success: false,
    message: "Too many login attempts. Try again after 15 minutes."
  },
  statusCode: 429
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);

app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);

app.use(uploadErrorHandler);

module.exports = app;
