const mongoose = require("mongoose");

const speciesSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Le nom de l'espèce est obligatoire."],
      trim: true,
      minlength: [1, "Le nom de l'espèce doit contenir au moins 1 caractère."],
      maxlength: [30, "Le nom de l'espèce ne doit pas dépasser 30 caractères."],
    },
    icon: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const Species = mongoose.model("Species", speciesSchema);

module.exports = Species;
