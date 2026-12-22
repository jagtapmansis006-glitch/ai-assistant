const express = require("express");
const { start, answer, report } = require("../controllers/adaptivecontroller.js");
const { protect } = require("../middleware/auth.js");

const router = express.Router();
router.use(protect);
router.post("/start", start);
router.post("/answer", answer);
router.get("/:id", report);

module.exports = router;
