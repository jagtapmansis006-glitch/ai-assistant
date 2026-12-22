const express = require("express");
const { register, login, getMe, verifyEmail, resendVerification } = require("../controllers/authcontroller.js");
const { protect } = require("../middleware/auth.js");
const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerification);
router.get("/me", protect, getMe);
const { forgotPassword, resetPassword } = require("../controllers/passwordcontroller.js");
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

const { listSessions, endSession } = require("../controllers/sessioncontroller.js");
router.get("/sessions", protect, listSessions);
router.delete("/sessions/:sid", protect, endSession);

module.exports = router;
