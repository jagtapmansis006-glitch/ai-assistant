const express = require("express");
const { open, submit, leaderboard, me } = require("../controllers/arenacontroller.js");
const { protect } = require("../middleware/auth.js");
const { authorize } = require("../middleware/authorize.js");

const router = express.Router();
router.use(protect, authorize("interview:take"));
router.get("/leaderboard", leaderboard);
router.get("/me", me);
router.get("/challenge/:frequency/:type", open);
router.post("/submit/:id", submit);

module.exports = router;
