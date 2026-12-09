const express = require("express");
const router = express.Router();
const Reminder = require("../models/Reminder");
const Treatment = require("../models/Treatment");
const Animal = require("../models/Animal");
const mongoose = require("mongoose");
const isAuthenticated = require("../middlewares/isAuthenticated");

// Route de récupération des rappels :
router.get("/reminders", isAuthenticated, async (req, res) => {
  try {
    // Récupération du paramètre facultatif animalId transmis dans l'URL :
    const { animalId } = req.query;

    // Initialisation des filtres :
    // On récupère uniquement les animaux du propriétaire connecté
    // et on exclut les animaux archivés.
    const filters = {
      userRef: req.user._id,
      isArchived: false,
    };

    // Si le frontend souhaite filtrer les rappels par animal :
    if (animalId) {
      // Vérification du format de l'identifiant MongoDB.
      // Cela permet d'éviter une erreur CastError lors de la recherche en BDD.
      if (!mongoose.isObjectIdOrHexString(animalId)) {
        return res
          .status(400)
          .json({ message: "L'identifiant de l'animal est invalide." });
      }

      // Ajout de l'identifiant de l'animal aux filtres existants.
      // Les critères de propriétaire et d'archivage sont conservés.
      filters._id = animalId;
    }

    // Récupération des animaux correspondant aux filtres :
    const animals = await Animal.find(filters);

    // Création d'un tableau contenant uniquement les identifiants des animaux :
    const animalIds = animals.map((animal) => animal._id);

    // Récupération des soins associés aux animaux.
    // L'opérateur $in permet de rechercher les soins dont animalRef
    // correspond à l'un des identifiants présents dans animalIds.
    const treatments = await Treatment.find({
      animalRef: { $in: animalIds },
    });

    // Création d'un tableau contenant uniquement les identifiants des soins :
    const treatmentIds = treatments.map((treatment) => treatment._id);

    // Récupération des rappels associés aux soins des animaux du propriétaire :
    const reminders = await Reminder.find({
      treatmentRef: { $in: treatmentIds },
    })
      .populate({
        // Remplacement de l'identifiant treatmentRef
        // par les informations du soin associé :
        path: "treatmentRef",

        // Sélection des propriétés nécessaires au frontend.
        // On conserve animalRef pour pouvoir effectuer le deuxième populate.
        select: "name date animalRef",

        // Populate imbriqué :
        // On accède à animalRef dans le soin précédemment récupéré
        // pour obtenir les informations de l'animal concerné.
        populate: {
          path: "animalRef",

          // Sélection du nom et de l'avatar de l'animal.
          // L'identifiant _id est également conservé par défaut.
          select: "name avatar.url",
        },
      })

      // Tri des rappels par date croissante :
      .sort({ date: 1 });

    // Retour des rappels et de leurs informations associées au frontend.
    // Si aucun rappel ne correspond aux filtres, un tableau vide est retourné.
    return res.status(200).json(reminders);
  } catch (error) {
    return res.status(500).json({ message: "Erreur interne du serveur." });
  }
});

// Route de suppression d'un rappel :
router.delete("/reminder/:id", isAuthenticated, async (req, res) => {
  try {
    // Récupération de l'identifiant du rappel transmis dans l'URL :
    const { id } = req.params;

    // Vérification du format de l'identifiant MongoDB :
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res
        .status(400)
        .json({ message: "L'identifiant du rappel est invalide." });
    }

    // Recherche du rappel en BDD :
    const reminder = await Reminder.findById(id);

    // Vérification de l'existence du rappel :
    if (!reminder) {
      return res.status(404).json({ message: "Rappel introuvable." });
    }

    // Recherche du soin associé au rappel :
    const treatment = await Treatment.findById(reminder.treatmentRef);

    // Vérification de l'existence du soin :
    if (!treatment) {
      return res.status(404).json({ message: "Rappel introuvable." });
    }

    // Recherche de l'animal associé au soin :
    // On vérifie également qu'il appartient à l'utilisateur connecté.
    // et qu'il n'est pas archivé
    const animal = await Animal.findOne({
      _id: treatment.animalRef,
      userRef: req.user._id,
      isArchived: false,
    });

    // Si l'animal n'existe pas ou appartient à un autre utilisateur
    // ou est archivé
    if (!animal) {
      return res.status(404).json({ message: "Rappel introuvable." });
    }

    // Suppression uniquement du rappel :
    await Reminder.findByIdAndDelete(id);

    // Confirmation de la suppression :
    return res.status(200).json({ message: "Rappel supprimé avec succès." });
  } catch (error) {
    return res.status(500).json({ message: "Erreur interne du serveur." });
  }
});

module.exports = router;
