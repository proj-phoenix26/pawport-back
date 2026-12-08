const { REMINDER_MODES } = require("../constants");
const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
  {
    treatmentRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Treatment",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    modes: {
      type: [
        {
          type: String,
          enum: Object.values(REMINDER_MODES),
        },
      ],
      required: true,
      validate: {
        validator: (modes) => {
          return modes.length > 0 && new Set(modes).size === modes.length;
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
