const { SEX, ARCHIVE_REASON } = require("../constants");
const mongoose = require("mongoose");

const animalSchema = new mongoose.Schema(
  {
    name: {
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
    sex: {
      type: String,
      enum: {
        values: Object.values(SEX),
        message: "Le sexe '{VALUE}' est invalide.",
      },
      required: [true, "Le sexe est obligatoire."],
    },
    dateOfBirth: {
      type: Date,
      required: [true, "La date de naissance est obligatoire."],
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
    breed: {
      type: String,
      default: null,
      trim: true,
    },
    microchipNumber: {
      type: String,
      default: null,
      trim: true,
      set: (value) =>
        typeof value === "string" && value.trim() === "" ? null : value,
      match: [
        /^\d{15}$/,
        "Le numéro de puce doit contenir exactement 15 chiffres, sans espaces.",
      ],
    },
    weight: {
      type: [
        new mongoose.Schema(
          {
            value: {
              type: Number,
              required: [true, "Le poids est obligatoire."],
              min: [0.1, "Le poids doit être supérieur à 0."],
            },
            date: {
              type: Date,
              required: [true, "La date du poids est obligatoire."],
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    archiveReason: {
      type: String,
      enum: {
        values: Object.values(ARCHIVE_REASON),
        message: "Le motif d'archivage '{VALUE}' est invalide.",
      },
      default: null,
    },
    userRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "La référence de l'utilisateur est obligatoire."],
    },
    speciesRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Species",
      required: [true, "L'espèce de l'animal est obligatoire."],
      set: (value) => (value === "" ? undefined : value),
    },
    veterinaryRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Veterinary",
    },
  },
  {
    timestamps: true,
  },
);

// Index unique partiel
animalSchema.index(
  { microchipNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      microchipNumber: { $type: "string" },
    },
  },
);

const Animal = mongoose.model("Animal", animalSchema);

module.exports = Animal;
