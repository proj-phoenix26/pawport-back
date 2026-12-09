const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI);

app.get("/health", (_, res) => {
  return res.status(200).json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// route d'inscription :
const userRoutes = require("./routes/user");
app.use(userRoutes);

// routes gestion du compte :
const profileRoutes = require("./routes/profile");
app.use(profileRoutes);

// route de bienvenue :
app.get("/", (req, res) => {
  try {
    return res.status(200).json("Bienvenue sur le serveur Pawport 🐱");
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

app.all(/.*/, (req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: `No routes matches ${req.method} ${req.originalUrl}`,
  });
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
