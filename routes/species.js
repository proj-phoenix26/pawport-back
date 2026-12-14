const express = require("express");
const router = express.Router();

const Species = require("../models/Species");

// Récupérer toutes les espèces
router.get("/species", async (req, res) => {
  try {
    const species = await Species.find();

    res.status(200).json({
      result: true,
      species: species,
    });
  } catch (error) {
    console.error("Erreur récupération espèces :", error);

    res.status(500).json({
      result: false,
      error: "Une erreur est survenue lors de la récupération des espèces.",
    });
  }
});

module.exports = router;
