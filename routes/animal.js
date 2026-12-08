const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Species = require("../models/Species");

router.get("/animals", isAuthenticated, async (req, res) => {
  try {
    // Récupère l'utilisateur connecté depuis le middleware
    const user = req.user;

    // Récupère tous les animaux de cet utilisateur, actifs et archivés
    const allAnimals = await Animal.find({ userRef: user._id });

    // Récupère le paramètre isArchived envoyé dans l'URL
    // Convertit la valeur "true" en booléen true, sinon false
    const isArchived = req.query.isArchived === "true";

    // Récupère uniquement les animaux correspondant au filtre
    // populate récupère les informations de l'espèce grâce à son ID
    const animals = await Animal.find({
      userRef: user._id,
      isArchived,
    }).populate("speciesRef");

    // Prépare les données des animaux pour la réponse API
    const animalsData = animals.map((animal) => ({
      name: animal.name,
      type: animal.speciesRef.name,
      breed: animal.breed,
    }));

    let activeAnimal = 0;
    let archivedAnimal = 0;

    // Parcours tous les animaux de l'utilisateur si l'animal et augmente le compteur selon son état
    for (let i = 0; i < allAnimals.length; i++) {
      if (!allAnimals[i].isArchived) {
        activeAnimal++;
      } else {
        archivedAnimal++;
      }
    }

    return res.status(200).json({ animalsData, activeAnimal, archivedAnimal });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
