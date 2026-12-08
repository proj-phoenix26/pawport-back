const mongoose = require("mongoose");

// model user :
const User = mongoose.model("User", {
  email: {
    type: String,
    required: true,
    unique: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  hash: {
    type: String,
    required: true,
  },
  token: String,
  tokenExpiresAt: Date,
});

module.exports = User;
