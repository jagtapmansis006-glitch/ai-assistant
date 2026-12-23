const express = require("express");
const { start, answer, report } = require("../controllers/adaptivecontroller.js");
const { protect } = require("../middleware/auth.js");

const router = express.Router();
const { authorize } = require("../middleware/authorize.js");
router.use(protect, authorize("interview:take"));
router.post("/start", start);
router.post("/answer", answer);
router.get("/:id", report);

module.exports = router;
