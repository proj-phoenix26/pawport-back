const User = require("../models/User");
const crypto = require("node:crypto");

const isAuthenticated = async (req, res, next) => {
  try {
    // Récupération du header Authorization :
    const authorization = req.headers.authorization;

    // Vérification de la présence du token Bearer :
    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentification requise.",
      });
    }

    // Récupération du token sans le préfixe Bearer :
    const token = authorization.replace("Bearer ", "");

    // Vérification du format du token :
    const tokenRegex = /^[a-f0-9]{32}$/;

    const isValid = tokenRegex.test(token);

    if (!isValid) {
      return res.status(401).json({
        message: "Token invalide.",
      });
    }

    // Hashage du token reçu :
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex")
      .slice(0, 32);

    // Recherche de l'utilisateur avec un token valide et non expiré :
    const user = await User.findOne({
      "token.value": hashedToken,
      "token.expiredAt": { $gt: new Date() },
    });

    // Vérification de l'existence de l'utilisateur :
    if (!user) {
      return res.status(401).json({
        message: "Token invalide ou expiré.",
      });
    }

    // Récupération de l'utilisateur connecté :
    req.user = user;

    // Passage à la route suivante :
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Erreur interne du serveur.",
    });
  }
};

module.exports = isAuthenticated;
