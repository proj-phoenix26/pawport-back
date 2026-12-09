const mongoose = require("mongoose");

const treatmentSchema = new mongoose.Schema(
  {
    animalRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Animal",
      required: [true, "La référence de l'animal est obligatoire."],
    },
    name: {
      type: String,
      required: [true, "Le nom du traitement est obligatoire."],
      trim: true,
      minlength: [
        1,
        "Le nom du traitement doit contenir au moins 1 caractère.",
      ],
      maxlength: [
        100,
        "Le nom du traitement ne doit pas dépasser 100 caractères.",
      ],
    },
    date: {
      type: Date,
      required: [true, "La date du traitement est obligatoire."],
    },
  },
  {
    timestamps: true,
  },
);

const Treatment = mongoose.model("Treatment", treatmentSchema);

module.exports = Treatment;
