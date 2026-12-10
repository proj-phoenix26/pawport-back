const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const Animal = require("../models/Animal");
const Treatment = require("../models/Treatment");
const Reminder = require("../models/Reminder");

mongoose.connect(process.env.MONGODB_URI);

// Affichage des soins :
router.get("/treatment/:animalRef", isAuthenticated, async (req, res) => {
  try {
    // Récup les infos user
    const user = req.user;

    // Récupère l'ID de l'animal depuis l'URL
    const { animalRef } = req.params;

    // Vérifie que l'animal appartien à l'utilisateur et n'est pas archivé
    const animal = await Animal.findOne({
      _id: animalRef,
      userRef: user._id,
      isArchived: false,
    });

    // Si l'animal n'existe pas renvoie un message d'erreur
    if (!animal) {
      return res.status(404).json({ message: "Animal introuvable ou archivé" });
    }

    // Recup tout les traitements associés à l'animal
    const treatments = await Treatment.find({
      animalRef,
    });

    // Renvoie au front les éléments nécéssaire à l'affichage.
    const treatmentsList = await Promise.all(
      treatments.map(async (element) => {
        const reminder = await Reminder.findOne({ treatmentRef: element._id });
        return {
          name: element.name,
          date: element.date,
          reminderDate: reminder ? reminder.date : null,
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

    // Ajout du soin selon modèle.
    const newTreatment = new Treatment({
      name,
      date,
      animalRef,
    });

    await newTreatment.save();

    // Ajout du rappel selon le choix de l'utilisateur ici addReminder représente true ou false.
    let newReminder = null;

    if (addReminder) {
      newReminder = new Reminder({
        treatmentRef: newTreatment._id,
        date: reminderDate,
        modes,
      });
      await newReminder.save();
    }

    res.status(200).json({
      treatment: newTreatment,
      reminder: newReminder || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
