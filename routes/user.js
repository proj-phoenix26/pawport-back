const express = require("express");
const router = express.Router();
const User = require("../models/User");
const isAuthenticated = require("../middlewares/isAuthenticated");
const validatePassword = require("../middlewares/validatePassword");
const argon2 = require("argon2");
const crypto = require("node:crypto");

// route d'inscription :
router.post("/user/signup", validatePassword("password"), async (req, res) => {
  try {
    // si req.body vide on retourne un objet vide pour que les conditions renvoient une erreur 400 au lieu de 500.
    const { email, firstName, lastName, password } = req.body || {};

    // vérification de l'existence de l'email :
    if (!email || typeof email !== "string") {
      return res.status(400).json({ message: "L'email doit être renseigné." });
    }

    // Vérification du prénom :
    if (!firstName || typeof firstName !== "string") {
      return res.status(400).json({
        message: "Le prénom doit être renseigné.",
      });
    }

    // Vérification du nom :
    if (!lastName || typeof lastName !== "string") {
      return res.status(400).json({
        message: "Le nom doit être renseigné.",
      });
    }

    // Normalisation de l'email :
    const normalizedEmail = email.trim().toLowerCase();

    // Vérification du format de l'email :
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res
        .status(400)
        .json({ message: "Le format de l'email est invalide." });
    }

    // Vérification de la longueur du prénom :
    if (firstName.trim().length < 1 || firstName.trim().length > 20) {
      return res.status(400).json({
        message: "Le prénom doit contenir entre 1 et 20 caractères.",
      });
    }

    // Vérification de la longueur du nom :
    if (lastName.trim().length < 1 || lastName.trim().length > 30) {
      return res.status(400).json({
        message: "Le nom doit contenir entre 1 et 30 caractères.",
      });
    }

    // Vérification de l'existence de l'utilisateur en BDD :
    const existingEmail = await User.findOne({ email: normalizedEmail });

    if (existingEmail) {
      return res.status(409).json({
        message: "L'email est déjà utilisé.",
      });
    }

    // Hashage du mot de passe avec Argon2id :
    const hash = await argon2.hash(password);

    // Génération du token de 32 caractères :
    const token = crypto.randomBytes(16).toString("hex");

    // Hashage du token avec SHA-256 :
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex")
      .slice(0, 32);

    // Définition de la durée de validité du token (7 jours) :
    const tokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Création du nouvel utilisateur :
    const newUser = new User({
      email: normalizedEmail,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      hash: hash,
      token: {
        value: hashedToken,
        expiredAt: tokenExpiresAt,
      },
    });

    // Sauvegarde de l'utilisateur en BDD :
    await newUser.save();

    // Retour des informations nécessaires au frontend :
    return res.status(201).json({
      _id: newUser._id,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      token: {
        value: token,
        expiredAt: tokenExpiresAt,
      },
    });
  } catch (error) {
    // Gestion d'un éventuel doublon d'email en BDD : error.keyPattern permet d'identifier le champ concerné par l'erreur d'unicité MongoDB
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(409).json({
        message: "L'email est déjà utilisé.",
      });
    }

    return res.status(500).json({
      message: "Erreur interne du serveur.",
    });
  }
});

// Route de connexion :
router.post("/user/signin", async (req, res) => {
  try {
    // Récupération des données transmises par le frontend :
    const { email, password } = req.body || {};

    // Vérification de l'email :
    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "L'email doit être renseigné.",
      });
    }

    // Vérification du mot de passe :
    if (!password || typeof password !== "string") {
      return res.status(400).json({
        message: "Le mot de passe doit être renseigné.",
      });
    }

    // Vérification de la longueur maximale du mot de passe :
    if (password.length > 64) {
      return res.status(400).json({
        message: "Le mot de passe est invalide.",
      });
    }

    // Normalisation de l'email :
    const normalizedEmail = email.trim().toLowerCase();

    // Vérification du format de l'email :
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Le format de l'email est invalide.",
      });
    }

    // Recherche de l'utilisateur en BDD :
    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Vérification de l'existence de l'utilisateur :
    if (!user) {
      return res.status(401).json({
        message: "E-mail ou mot de passe incorrect.",
      });
    }

    // Vérification du mot de passe avec Argon2id :
    const isValid = await argon2.verify(user.hash, password);

    // Si le mot de passe est incorrect :
    if (!isValid) {
      return res.status(401).json({
        message: "E-mail ou mot de passe incorrect.",
      });
    }

    // Génération d'un nouveau token de 32 caractères :
    const token = crypto.randomBytes(16).toString("hex");

    // Hashage du nouveau token :
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex")
      .slice(0, 32);

    // Définition de la nouvelle date d'expiration :
    const tokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Mise à jour du token de l'utilisateur :
    user.token.value = hashedToken;
    user.token.expiredAt = tokenExpiresAt;

    // Sauvegarde des modifications en BDD :
    await user.save();

    // Retour des informations nécessaires au frontend :
    return res.status(200).json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      token: {
        value: token,
        expiredAt: tokenExpiresAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur interne du serveur.",
    });
  }
});

// Route de déconnexion :
router.post("/user/logout", isAuthenticated, async (req, res) => {
  try {
    // Récupération de l'utilisateur connecté :
    const user = req.user;

    // Invalidation du token et de sa date d'expiration :
    user.token.value = null;
    user.token.expiredAt = null;

    // Sauvegarde des modifications en BDD :
    await user.save();

    // Confirmation de la déconnexion :
    return res.status(200).json({
      message: "Déconnexion réussie.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur interne du serveur",
    });
  }
});

module.exports = router;
