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

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Route de health check :
app.get("/healthz", (_, res) => {
  if (mongoose.connection.readyState === 1) {
    res.status(200).send("OK");
  } else {
    res.status(500).send("Database connection failed");
  }
});

// Routes pour l'accueil :
app.use(require("./routes/home"));

// Routes pour les animaux :
app.use(require("./routes/animal"));

// Routes pour l'utilisateur :
app.use(require("./routes/user"));

// Routes pour le compte utilisateur :
// Amélioration possible -> fusionner avec les routes /user
app.use(require("./routes/profile"));

// Routes pour les rappels :
app.use(require("./routes/reminder"));

// routes pour le passeport :
app.use(require("./routes/animalPassport"));

// Routes pour les vétérinaires :
app.use(require("./routes/veterinary"));

// Routes pour les soins :
app.use(require("./routes/treatment"));

// Routes pour les documents :
app.use(require("./routes/documents"));

app.use(require("./routes/species"));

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
