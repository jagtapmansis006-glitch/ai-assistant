const express = require("express");
const { register, login, getMe, verifyEmail, resendVerification } = require("../controllers/authcontroller.js");
const { protect } = require("../middleware/auth.js");
const router = express.Router();
router.post("/register", register);
const { limit } = require("../utils/ratelimit.js");
router.post("/login", limit("login", 20, 15), login);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", limit("resend", 5, 15), resendVerification);
router.get("/me", protect, getMe);
const { forgotPassword, resetPassword } = require("../controllers/passwordcontroller.js");
router.post("/forgot-password", limit("forgot", 5, 15), forgotPassword);
router.post("/reset-password", resetPassword);

const { listSessions, endSession } = require("../controllers/sessioncontroller.js");
router.get("/sessions", protect, listSessions);
router.delete("/sessions/:sid", protect, endSession);

const { changePassword } = require("../controllers/changepassword.js");
router.post("/change-password", protect, limit("change", 10, 15), changePassword);

module.exports = router;
