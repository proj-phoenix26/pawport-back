const router = express.Router();
const express = require("express");
const isAuthenticated = require("../isAuthenticated");
const validatePassword = require("../validatePassword");
const User = require("../models/User");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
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
    const userDetails = await User.findById(req.params.id);
    return res.status(200).json(userDetails);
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
        const base64Picture = convertToBase64(req.files.picture);
        const profilePicture = await cloudinary.uploader.upload(base64Picture);
        user.avatarUrl = profilePicture;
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
  "/user/update/password",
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
      if (!currentPassword) {
        return res.status(403).json({
          message: "Le mot de passe actuel est incorrect",
        });
      }
      const newHash = await argon2.hash(newPassword);
      user.hash = newHash;
      user.token = "";
      user.tokenExpiresAt = {};
      await userSave();
      return res.status(200).json({
        message: "Mot de passe modifié avec succès",
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
);

// route suppression de compte :
router.delete("/user/delete/", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;
    await mongoose.model("Treatment").deleteMany({ userId: user._id });
    await mongoose.model("Reminder").deleteMany({ userId: user._id });
    await mongoose.model("Document").deleteMany({ userId: user._id });
    await mongoose.model("Animal").deleteMany({ userId: user._id });
    await User.deleteOne({ _id: user._id });
    return res.status(200).json({
      message: "Utilisateur et données supprimées !",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
