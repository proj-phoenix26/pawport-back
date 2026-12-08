const mongoose = require("mongoose");

const treatmentSchema = new mongoose.Schema(
  {
    animalRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Animal",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Treatment = mongoose.model("Treatment", treatmentSchema);

module.exports = Treatment;
