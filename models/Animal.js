const mongoose = require("mongoose");

const animalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      set: (value) => {
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
      minlength: 1,
      maxlength: 30,
    },
    avatarUrl: {
      type: String,
      default: null,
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
    breed: {
      type: String,
      default: null,
      trim: true,
    },
    microchipNumber: {
      type: String,
      default: null,
      trim: true,
      set: (value) => (value === "" ? null : value),
      match: [
        /^\d{15}$/,
        "15 chiffres, sans espaces. Laisse ce champ vide si tu ne connais pas le numéro.",
      ],
    },
    weight: [
      {
        value: {
          type: Number,
          default: null,
        },
        date: {
          type: Date,
          required: function () {
            return this.value != null;
          },
        },
      },
    ],
    isArchived: {
      type: Boolean,
      default: false,
    },
    userRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    speciesRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Species",
      required: true,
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
