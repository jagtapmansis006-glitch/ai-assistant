const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const connectDB = require("./config/db.js");
require("dotenv").config();
const authRoutes = require("./routes/auth.js");
const interviewRoutes = require("./routes/interview.js");
const resumeRoutes = require("./routes/resume.js");

connectDB();
const app = express();
app.use(
  cors({
    origin: [process.env.APP_URL?.replace(/\/$/, ""), "https://ai-assistant-eight-flame.vercel.app", "http://localhost:3000"].filter(Boolean),
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/adaptive", require("./routes/adaptive.js"));
app.use("/api/resume", resumeRoutes);
app.use("/api/readiness", require("./routes/readiness.js"));
app.use("/api/company", require("./routes/company.js"));
app.use("/api/arena", require("./routes/arena.js"));
app.use("/api/mentor", require("./routes/mentor.js"));
app.use("/api/admin", require("./routes/admin.js"));
const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("Backend is running!");
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`),
);
