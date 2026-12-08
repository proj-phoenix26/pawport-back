const mongoose = require("mongoose");

const veterinarySchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      set: (value) => {
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      set: (value) => {
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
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
      required: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "L'adresse email est invalide."], // [^\s@]+ => un ou plusieurs caractères sauf l'espace ou le caractère « @ »
      unique: true,
    },
    phoneNumber: {
      type: String,
      required: true,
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
