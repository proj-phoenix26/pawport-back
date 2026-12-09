const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI);

// Route de healthcheck :
app.get("/healthz", (_, res) => {
  if (mongoose.connection.readyState === 1) {
    res.status(200).send("OK");
  } else {
    res.status(500).send("Database connection failed");
  }
});

const homeRoutes = require("./routes/home");
app.use(homeRoutes);

const userRoutes = require("./routes/user");
app.use(userRoutes);

const animalRoutes = require("./routes/animal");
app.use(animalRoutes);

// routes gestion du compte :
const profileRoutes = require("./routes/profile");
app.use(profileRoutes);

// Routes de gestion des rappels :
const reminderRoutes = require("./routes/reminder");
app.use(reminderRoutes);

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
