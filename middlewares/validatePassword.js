const validatePassword = (field) => {
  return (req, res, next) => {
    const password = req.body?.[field];

    // Vérification de la présence et du type du mot de passe :
    if (!password || typeof password !== "string") {
      return res.status(400).json({
        message: "Le mot de passe doit être renseigné.",
      });
    }

    // Vérification de la longueur du mot de passe :
    if (password.length < 12 || password.length > 64) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir entre 12 et 64 caractères.",
      });
    }

    // Vérification de la présence d'une majuscule :
    const uppercaseRegex = /[A-Z]/;

    if (!uppercaseRegex.test(password)) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins une majuscule.",
      });
    }

    // Vérification de la présence d'un chiffre :
    const numberRegex = /[0-9]/;

    if (!numberRegex.test(password)) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins un chiffre.",
      });
    }

    // Vérification de la présence d'un caractère spécial :
    const specialCharacterRegex = /[!@#$%^&*(),.?":;{}<>\-_+=]/;

    if (!specialCharacterRegex.test(password)) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins un caractère spécial.",
      });
    }

    // Si toutes les conditions sont respectées :
    next();
  };
};

module.exports = validatePassword;
