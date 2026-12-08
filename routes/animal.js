const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Species = require("../models/Species");

router.get("/animals", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;

    const isArchived = req.query.isArchived === "true";

    const animals = await Animal.find({ owner: user._id, isArchived });

    const animalsData = animals.map((animal) => ({
      name: animal.name,
      type: animal.type,
      breed: animal.breed,
      archiveReason: animal.archiveReason,
    }));

    let activeAnimal = 0;

    for (let i = 0; i < animals.length; i++) {
      if (!animals[i].isArchived) {
        activeAnimal++;
      }
    }

    let archivedAnimal = 0;

    for (let i = 0; i < animals.length; i++) {
      if (animals[i].isArchived) {
        archivedAnimal++;
      }
    }

    return res.status(200).json({ animalsData, activeAnimal, archivedAnimal });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
