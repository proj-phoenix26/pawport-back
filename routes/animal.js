const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Species = require("../models/Species");

router.get("/animals", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;

    const allAnimals = await Animal.find({ userRef: user._id });

    const isArchived = req.query.isArchived === "true";

    const animals = await Animal.find({
      userRef: user._id,
      isArchived,
    }).populate("speciesRef");

    const animalsData = animals.map((animal) => ({
      name: animal.name,
      type: animal.speciesRef.name,
      breed: animal.breed,
    }));

    let activeAnimal = 0;

    for (let i = 0; i < allAnimals.length; i++) {
      if (!allAnimals[i].isArchived) {
        activeAnimal++;
      }
    }

    let archivedAnimal = 0;

    for (let i = 0; i < allAnimals.length; i++) {
      if (allAnimals[i].isArchived) {
        archivedAnimal++;
      }
    }

    return res.status(200).json({ animalsData, activeAnimal, archivedAnimal });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
