const { REMINDER_MODES } = require("../constants");
const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
  {
    treatmentRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Treatment",
      required: [true, "La référence du traitement est obligatoire."],
    },
    date: {
      type: Date,
      required: [true, "La date du rappel est obligatoire."],
    },
    modes: {
      type: [
        {
          type: String,
          enum: {
            values: Object.values(REMINDER_MODES),
            message: "Le mode de rappel '{VALUE}' est invalide.",
          },
        },
      ],
      required: [true, "Au moins un mode de rappel est obligatoire."],
      validate: {
        validator: (modes) => {
          return (
            Array.isArray(modes) &&
            modes.length > 0 &&
            new Set(modes).size === modes.length
          );
        },
        message: "Au moins un mode de rappel unique est requis.",
      },
    },
  },
  {
    timestamps: true,
  },
);

const Reminder = mongoose.model("Reminder", reminderSchema);

module.exports = Reminder;
