const User = require("../models/User.js");
const { permissionsFor } = require("../config/roles.js");
// Use after protect
const authorize = (permission) => async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("role permissions");
    if (!user || !permissionsFor(user).includes(permission))
      return res.status(403).json({ message: "You do not have permission for this." });
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
module.exports = { authorize };
