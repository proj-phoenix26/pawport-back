const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    animalRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Animal",
      required: [true, "La référence de l'animal est obligatoire."],
    },
    name: {
      type: String,
      required: [true, "Le nom du document est obligatoire."],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, "L'identifiant public du document est obligatoire."],
      trim: true,
    },
    url: {
      type: String,
      required: [true, "L'URL du document est obligatoire."],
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
        message: "L'URL du document est invalide.",
      },
    },
  },
  {
    timestamps: true,
  },
);

const Document = mongoose.model("Document", documentSchema);

module.exports = Document;
