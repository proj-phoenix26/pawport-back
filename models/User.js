const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      set: (value) => {
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
      minlength: 1,
      maxlength: 30,
    },
    lastName: {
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
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "L'adresse email est invalide."], // [^\s@]+ => un ou plusieurs caractères sauf l'espace ou le caractère « @ »
      unique: true,
    },
    hash: {
      type: String,
      required: true,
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
        required: function () {
          return this.token?.value != null;
        },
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
