const express = require("express");
const c = require("../controllers/readinesscontroller.js");
const { protect } = require("../middleware/auth.js");
const { authorize } = require("../middleware/authorize.js");

const router = express.Router();
router.use(protect);
router.get("/config", authorize("settings:manage"), c.readConfig);
router.put("/config", authorize("settings:manage"), c.saveConfig);
router.get("/", authorize("interview:take"), c.status);
router.post("/test", authorize("interview:take"), c.startTest);
router.post("/test/:id", authorize("interview:take"), c.submitTest);
router.post("/calculate", authorize("interview:take"), c.calculate);

module.exports = router;
