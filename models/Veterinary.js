const mongoose = require("mongoose");

const veterinarySchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "Le prénom du vétérinaire est obligatoire."],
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
      required: [true, "Le nom du vétérinaire est obligatoire."],
      trim: true,
      set: (value) => {
        if (!value) return value;
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
      minlength: [1, "Le nom doit contenir au moins 1 caractère."],
      maxlength: [30, "Le nom ne doit pas dépasser 30 caractères."],
    },
    address: {
      street: {
        type: String,
        trim: true,
      },
      postalCode: {
        type: String,
        trim: true,
      },
      city: {
        type: String,
        trim: true,
      },
      country: {
        type: String,
        trim: true,
      },
    },
    email: {
      type: String,
      required: [true, "L'adresse email du vétérinaire est obligatoire."],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "L'adresse email est invalide."], // [^\s@]+ => un ou plusieurs caractères sauf l'espace ou le caractère « @ »
      unique: true,
    },
    phoneNumber: {
      type: String,
      required: [
        true,
        "Le numéro de téléphone du vétérinaire est obligatoire.",
      ],
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

const Veterinary = mongoose.model("Veterinary", veterinarySchema);

module.exports = Veterinary;
