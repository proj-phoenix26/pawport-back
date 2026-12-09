const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");
const validatePassword = require("../middlewares/validatePassword");
const User = require("../models/User");
const Treatment = require("../models/Treatment");
const Reminder = require("../models/Reminder");
const Document = require("../models/Document");
const Animal = require("../models/Animal");
const cloudinary = require("cloudinary").v2;
const mongoose = require("mongoose");
const fileUpload = require("express-fileupload");
const argon2 = require("argon2");

const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

const app = express();
app.use(express.json());

// route consultation profil :
router.get("/user/:id", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;
    const userDetails = await User.findById(user);
    return res.status(200).json({
      firstName: userDetails.firstName,
      lastName: userDetails.lastName,
      email: userDetails.email,
      avatar: userDetails.avatar.url,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// route modification profil :
router.put(
  "/user/update/:id",
  isAuthenticated,
  fileUpload(),
  async (req, res) => {
    try {
      const user = req.user;
      if (req.body.firstName) {
        user.firstName = req.body.firstName;
      }
      if (req.body.lastName) {
        user.lastName = req.body.lastName;
      }
      if (req.files) {
        const oldPublicId = user.avatar?.publicId;
        const base64Picture = convertToBase64(req.files.picture);
        const profilePicture = await cloudinary.uploader.upload(base64Picture);
        user.avatar = {
          url: profilePicture.secure_url,
          publicId: profilePicture.public_id,
        };
        if (oldPublicId) {
          await cloudinary.uploader.destroy(oldPublicId);
        }
      }
      if (req.body.email) {
        user.email = req.body.email;
      }
      await user.save();
      return res.status(200).json({ message: "Informations mises à jour !" });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
);

// Route modification mot de passe :
router.put(
  "/user/update/password/:id",
  isAuthenticated,
  validatePassword("newPassword"),
  async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body || {};
      const user = req.user;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message: "Les deux mots de passe doivent être renseignés",
        });
      }
      const isValid = await argon2.verify(user.hash, currentPassword);
      if (!isValid) {
        return res.status(403).json({
          message: "Le mot de passe actuel est incorrect",
        });
      }
      const newHash = await argon2.hash(newPassword);
      user.hash = newHash;
      user.token = {};
      await user.save();
      return res.status(200).json({
        message: "Mot de passe modifié avec succès",
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
);

// route suppression de compte :
router.delete("/user/delete/:id", isAuthenticated, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  const user = req.user;

  let cloudinaryIdsToDelete = [];

  try {
    const userToDelete = await User.findById(user)
      .select("avatar.publicId")
      .session(session);

    if (!userToDelete) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: "Utilisateur non trouvé." });
    }

    if (userToDelete.avatar?.publicId) {
      cloudinaryIdsToDelete.push(userToDelete.avatar.publicId);
    }
    const animals = await Animal.find({ userRef: user })
      .select("avatar.publicId")
      .session(session);

    const animalIds = animals.map((anim) => anim._id);

    animals.forEach((animal) => {
      if (animal.avatar.publicId) {
        cloudinaryIdsToDelete.push(animal.avatar.publicId);
      }
    });

    if (animalIds.length > 0) {
      const documents = await Document.find({ animalId: { $in: animalIds } })
        .select("publicId")
        .session(session);

      documents.forEach((doc) => {
        if (doc.publicId) cloudinaryIdsToDelete.push(doc.publicId);
      });

      const treatments = await Treatment.find({ animalId: { $in: animalIds } })
        .select("_id")
        .session(session);

      const treatmentIds = treatments.map((treatment) => treatment._id);

      if (treatmentIds.length > 0) {
        await Reminder.deleteMany({
          treatmentId: { $in: treatmentIds },
        }).session(session);
      }

      await Treatment.deleteMany({ animalId: { $in: animalIds } }).session(
        session,
      );
      await Document.deleteMany({ animalId: { $in: animalIds } }).session(
        session,
      );
    }

    await Animal.deleteMany({ userRef: user }).session(session);
    await User.deleteOne({ _id: user }).session(session);

    await session.commitTransaction();
    session.endSession();

    if (cloudinaryIdsToDelete.length > 0) {
      await cloudinary.api.delete_resources(cloudinaryIdsToDelete);
    }

    return res.status(200).json({
      message: "Utilisateur et données supprimés avec succès.",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Erreur lors du delete cascade complet :", error);
    return res
      .status(500)
      .json({ error: "Une erreur est survenue lors de la suppression." });
  }
});

module.exports = router;
