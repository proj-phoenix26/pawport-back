const express = require("express");
const cloudinary = require("cloudinary").v2;
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Species = require("../models/Species");
const { getAnimalAvatarFolder } = require("../helpers/cloudinaryHelper");

const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

router.get("/animals", isAuthenticated, async (req, res) => {
  try {
    // Récupère l'utilisateur connecté depuis le middleware
    const user = req.user;

    const animals = req.query.isArchived
      ? await Animal.find({
          userRef: user._id,
          isArchived: req.query.isArchived === "true",
        }).populate("speciesRef")
      : await Animal.find({ userRef: user._id }).populate("speciesRef");

    // Prépare les données des animaux pour la réponse API
    const animalsData = animals.map((animal) => ({
      _id: animal._id,
      name: animal.name,
      avatar: animal.avatar?.url || null,
      breed: animal.breed,
      type: animal.speciesRef.name,
      icon: animal.speciesRef.icon,
      veterinaryRef: animal.veterinaryRef || null,
      isArchived: animal.isArchived,
    }));

    let activeAnimalsCount = await Animal.countDocuments({
      userRef: user._id,
      isArchived: false,
    });

    let archivedAnimalsCount = await Animal.countDocuments({
      userRef: user._id,
      isArchived: true,
    });

    return res
      .status(200)
      .json({ animalsData, activeAnimalsCount, archivedAnimalsCount });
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
          .json({ message: "L'espèce séléctionnée n'existe pas" });
      }
    }

    if (microchipNumber) {
      const existingAnimal = await Animal.findOne({ microchipNumber });

      if (existingAnimal) {
        return res.status(400).json({
          message: "Le numéro de puce saisi est déjà enregistré",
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

    // Valide les données de l'animal avant l'upload Cloudinary
    await newAnimal.validate();

    if (req.files && req.files.picture) {
      const picture = req.files.picture;

      const result = await cloudinary.uploader.upload(
        convertToBase64(picture),
        {
          asset_folder: getAnimalAvatarFolder(user._id, newAnimal._id),
        },
      );
      newAnimal.avatar = {
        publicId: result.public_id,
        url: result.secure_url,
      };
    }
    // Enregistre l'animal une fois toutes les opérations réussies
    await newAnimal.save();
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
