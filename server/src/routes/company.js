const express = require("express");
const { list, start, answer, report } = require("../controllers/companycontroller.js");
const { protect } = require("../middleware/auth.js");
const { authorize } = require("../middleware/authorize.js");

const router = express.Router();
router.use(protect, authorize("interview:take"));
router.get("/list", list);
router.post("/start", start);
router.post("/answer", answer);
router.get("/:id", report);

module.exports = router;
