const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");
const Animal = require("../models/Animal");
const cloudinary = require("cloudinary").v2;

const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

// route consultation passeport:
router.get("/animal/passport/:id", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;
    const animalDetails = await Animal.findById(req.params.id)
      .populate("speciesRef")
      .populate("veterinaryRef");

    // Vérifier que l'animal existe
    if (!animalDetails) {
      return res.status(404).json({ message: "Animal introuvable." });
    }

    // Calcul de l'age de l'animal
    const calculateAge = (dateOfBirth) => {
      const today = new Date();
      const birthDate = new Date(dateOfBirth);

      let age = today.getFullYear() - birthDate.getFullYear();

      const month = today.getMonth() - birthDate.getMonth();

      if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      return age;
    };

    if (user._id.toString() !== animalDetails.userRef._id.toString()) {
      return res.status(400).json("Unauthorized !");
    } else {
      return res.status(200).json({
        name: animalDetails.name,
        breed: animalDetails.breed,
        avatar: animalDetails.avatar?.url || null,
        icon: animalDetails.speciesRef.icon,
        weight: animalDetails.weight,
        isArchived: animalDetails.isArchived,
        species: animalDetails.speciesRef.name,
        microchip: animalDetails.microchipNumber,
        dateOfBirth: animalDetails.dateOfBirth,
        age: calculateAge(animalDetails.dateOfBirth),
        sex: animalDetails.sex,
        owner: user.firstName,
        veterinary: animalDetails.veterinaryRef
          ? {
              officeName: animalDetails.veterinaryRef.officeName,
              firstName: animalDetails.veterinaryRef.firstName,
              lastName: animalDetails.veterinaryRef.lastName,
              phoneNumber: animalDetails.veterinaryRef.phoneNumber,
              email: animalDetails.veterinaryRef.email,
            }
          : null,
      });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// route modification d'un passeport:
router.put("/passeport/update/:id", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;
    const animalToUpdate = await Animal.findById(req.params.id);
    if (user._id.toString() !== animalToUpdate.userRef.toString()) {
      return res.status(400).json("Unauthorized !");
    } else {
      if (animalToUpdate.isArchived) {
        return res.status(400).json("Can't update archived animals");
      } else {
        if (req.body?.name) {
          animalToUpdate.name = req.body.name;
        }
        if (req.body?.breed) {
          animalToUpdate.breed = req.body.breed;
        }
        if (req.body?.microchipNumber) {
          animalToUpdate.microchipNumber = req.body.microchipNumber;
        }
        if (req.files) {
          const oldPublicId = animalToUpdate.avatar?.publicId;
          const base64Picture = convertToBase64(req.files.picture);
          const profilePicture = await cloudinary.uploader.upload(
            base64Picture,
            {
              folder: `animals/${animalToUpdate._id}`,
            },
          );
          animalToUpdate.avatar = {
            url: profilePicture.secure_url,
            publicId: profilePicture.public_id,
          };
          if (oldPublicId) {
            await cloudinary.uploader.destroy(oldPublicId);
          }
        }
        if (req.body?.dateOfBirth) {
          animalToUpdate.dateOfBirth = req.body.dateOfBirth;
        }
        if (req.body?.weight) {
          animalToUpdate.weight.push({
            value: req.body.weight,
            date: new Date(),
          });
        }

        await animalToUpdate.save();
        return res.status(200).json({ message: "Informations mises à jour !" });
      }
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Route d'archivage d'un animal :
router.put("/archive/animal/:id", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;
    const animalToArchive = await Animal.findById(req.params.id);

    if (user._id.toString() !== animalToArchive.userRef.toString()) {
      return res.status(400).json("Unauthorized !");
    } else {
      animalToArchive.isArchived = true;
      await animalToArchive.save();
      return res.status(200).json({ message: "Animal archivé !" });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
