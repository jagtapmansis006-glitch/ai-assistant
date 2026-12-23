const mongoose = require("mongoose");
module.exports = mongoose.model("Setting", new mongoose.Schema({ registrationOpen: { type: Boolean, default: true } }));
