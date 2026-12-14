const express = require("express");
const cloudinary = require("cloudinary").v2;
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Species = require("../models/Species");

const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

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
      _id: animal._id,
      name: animal.name,
      type: animal.speciesRef.name,
      icon: animal.speciesRef.icon,
      breed: animal.breed,
      avatar: animal.avatar?.url || null,
      veterinaryRef: animal.veterinaryRef || null,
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

router.post("/animal/add", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;

    const {
      name,
      speciesRef,
      breed,
      microchipNumber,
      weight,
      sex,
      dateOfBirth,
    } = req.body;

    if (speciesRef) {
      const species = await Species.findById(speciesRef);

      if (!species) {
        return res
          .status(400)
          .json({ message: "L'éspèce séléctionnée n'existe pas" });
      }
    }

    if (microchipNumber) {
      const existingAnimal = await Animal.findOne({ microchipNumber });

      if (existingAnimal) {
        return res.status(400).json({
          message: "This microchip number is already registered",
        });
      }
    }

    const newAnimal = new Animal({
      name,
      sex,
      dateOfBirth,
      speciesRef,
      breed,
      microchipNumber,
      userRef: user._id,
    });

    if (weight !== undefined) {
      newAnimal.weight.push({
        value: Number(weight),
        date: new Date(),
      });
    }

    await newAnimal.save();

    if (req.files && req.files.picture) {
      const picture = req.files.picture;

      const result = await cloudinary.uploader.upload(
        convertToBase64(picture),
        {
          folder: `animal/${newAnimal._id}`,
        },
      );
      newAnimal.avatar = {
        publicId: result.public_id,
        url: result.secure_url,
      };

      await newAnimal.save();
    }
    return res.status(201).json(newAnimal);
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = {};

      for (const field in error.errors) {
        errors[field] = error.errors[field].message;
      }

      return res.status(400).json({ errors });
    }

    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
