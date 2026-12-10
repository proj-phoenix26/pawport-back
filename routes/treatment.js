const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Treatment = require("../models/Treatment");
const Reminder = require("../models/Reminder");

mongoose.connect(process.env.MONGODB_URI);

// Affichage des soins :
router.get("/treatments/:animalId", isAuthenticated, async (req, res) => {
  try {
    // Récup les infos user
    const user = req.user;

    // Récupère l'ID de l'animal depuis l'URL
    const { animalId } = req.params;

    // Vérifie que l'animal appartien à l'utilisateur et n'est pas archivé
    const animal = await Animal.findOne({
      _id: animalId,
      userRef: user._id,
      isArchived: false,
    });

    // Si l'animal n'existe pas renvoie un message d'erreur
    if (!animal) {
      return res.status(404).json({ message: "Animal introuvable ou archivé" });
    }

    // Recup tout les traitements associés à l'animal
    const treatments = await Treatment.find({
      animalId,
    });

    // Renvoie au front les éléments nécéssaire à l'affichage.
    const treatmentsList = await Promise.all(
      treatments.map(async (element) => {
        const reminder = await Reminder.findOne({ treatmentRef: element._id });

        // Si un reminder existe je l'envoie
        if (reminder) {
          return {
            name: element.name,
            date: element.date,
            reminderDate: reminder.date,
          };
        }
        // Sinon je renvoie juste le nom du traitement et la date d'ajout
        return {
          name: element.name,
          date: element.date,
        };
      }),
    );

    res.status(200).json(treatmentsList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Route ajout d'un soin :
router.post("/treatment", isAuthenticated, async (req, res) => {
  try {
    // Récupère les infos user
    const user = req.user;

    const { name, date, animalRef, addReminder, reminderDate, modes } =
      req.body;

    // récup seulement l'animal selectionné du user connecté.
    const animal = await Animal.findOne({
      _id: animalRef,
      userRef: user._id,
      isArchived: false,
    });

    // Si aucun animal trouvé renvoie un message d'erreur
    if (!animal) {
      return res.status(404).json({ message: "Animal introuvable ou archivé" });
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // ajout du soin selon le model.
      const newTreatment = new Treatment({
        name,
        date,
        animalRef,
      });

      await newTreatment.save({ session });

      // Ajout du reminder
      let newReminder = null;

      if (addReminder) {
        newReminder = new Reminder({
          treatmentRef: newTreatment._id,
          date: reminderDate,
          modes,
        });

        await newReminder.save({ session });
      }

      await session.commitTransaction();

      res.status(200).json({
        treatment: newTreatment,
        reminder: newReminder,
      });
    } catch (error) {
      await session.abortTransaction();
      res.status(500).json({ message: error.message });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
