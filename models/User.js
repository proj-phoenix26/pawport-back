const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "Le prénom est obligatoire."],
      trim: true,
      set: (value) => {
        if (!value) return value;
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
      minlength: [1, "Le prénom doit contenir au moins 1 caractère."],
      maxlength: [30, "Le prénom ne doit pas dépasser 30 caractères."],
    },
    lastName: {
      type: String,
      required: [true, "Le nom est obligatoire."],
      trim: true,
      set: (value) => {
        if (!value) return value;
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
      minlength: [1, "Le nom doit contenir au moins 1 caractère."],
      maxlength: [30, "Le nom ne doit pas dépasser 30 caractères."],
    },
    avatar: {
      type: new mongoose.Schema(
        {
          publicId: {
            type: String,
            required: [
              true,
              "L'identifiant public de l'avatar est obligatoire.",
            ],
            trim: true,
          },
          url: {
            type: String,
            required: [true, "L'URL de l'avatar est obligatoire."],
            trim: true,
            validate: {
              validator: (url) => {
                if (!url) return true;
                try {
                  const parsedUrl = new URL(url);
                  return ["http:", "https:"].includes(parsedUrl.protocol);
                } catch {
                  return false;
                }
              },
              message: "L'URL de l'avatar est invalide.",
            },
          },
        },
        { _id: false },
      ),
      default: null,
    },
    email: {
      type: String,
      required: [true, "L'adresse email est obligatoire."],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "L'adresse email est invalide."], // [^\s@]+ => un ou plusieurs caractères sauf l'espace ou le caractère « @ »
      unique: true,
    },
    hash: {
      type: String,
      required: [true, "Le mot de passe chiffré est obligatoire."],
    },
    token: {
      value: {
        type: String,
        default: null,
        trim: true,
        match: [
          /^[a-zA-Z0-9]{32}$/,
          "Le token doit contenir exactement 32 caractères alphanumériques.",
        ],
      },
      expiredAt: {
        type: Date,
        required: [
          function () {
            return this.token?.value != null;
          },
          "La date d'expiration du token est obligatoire.",
        ],
      },
    },
  },
  {
    timestamps: true,
  },
);

// Index unique partiel
userSchema.index(
  { "token.value": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "token.value": { $type: "string" },
    },
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
