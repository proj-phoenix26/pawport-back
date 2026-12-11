const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Document = require("../models/Document");
const Treatment = require("../models/Treatment");
const Species = require("../models/Species");

router.get("/home", isAuthenticated, async (req, res) => {
  try {
    // Récupère l'utilisateur connecté depuis le middleware
    const user = req.user;

    // Récupère son prénom
    const firstName = user.firstName;

    // Récupère uniquement les animaux actifs de cet utilisateur
    // populate récupère les informations de l'espèce grâce à son ID
    const animals = await Animal.find({
      userRef: req.user._id,
      isArchived: false,
    }).populate("speciesRef");

    // Prépare les données des animaux pour la réponse API
    const animalsData = animals.map((animal) => ({
      _id: animal._id,
      name: animal.name,
      type: animal.speciesRef.name,
      breed: animal.breed,
      avatarUrl: animal.avatar?.url,
    }));

    // Compte le nombre d'animaux actifs
    const activeAnimalsCount = animals.filter(
      (animal) => !animal.isArchived,
    ).length;

    let documentsCount = 0;
    let healthCount = 0;

    // Parcours tous les animaux actifs et récupère les documents et les traitements lié à l'animal
    for (let i = 0; i < animals.length; i++) {
      const documents = await Document.find({
        animalRef: animals[i]._id,
      });
      documentsCount += documents.length;

      const health = await Treatment.find({
        animalRef: animals[i]._id,
      });
      healthCount += health.length;
    }

    return res.status(200).json({
      firstName,
      animalsData,
      healthCount,
      documentsCount,
      activeAnimalsCount,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
