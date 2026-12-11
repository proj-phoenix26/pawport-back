require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const cors = require("cors");
const fileUpload = require("express-fileupload");

const app = express();
app.use(cors());
app.use(express.json());
app.use(fileUpload());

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
// routes gestion du passeport :
const passportRoutes = require("./routes/animalPassport");
app.use(passportRoutes);

const veterinaryRoutes = require("./routes/veterinary");
app.use(veterinaryRoutes);

// Route d'ajout d'un soin :
const treatmentRoutes = require("./routes/treatment");
app.use(treatmentRoutes);
// Routes gestion des documents :
const documentsRoutes = require("./routes/documents");
app.use(documentsRoutes);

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
