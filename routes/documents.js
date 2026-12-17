const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");
const Animal = require("../models/Animal");
const Document = require("../models/Document");
const cloudinary = require("cloudinary").v2;
const { getAnimalDocumentsFolder } = require("../helpers/cloudinaryHelper");

const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

// route d'ajout d'un document :
router.post(
  "/animal/:animalId/document/add",
  isAuthenticated,
  async (req, res) => {
    // Rend le résultat de l'upload accessible dans le catch
    let result;

    try {
      const user = req.user;
      const { name, animalRef } = req.body;
      const { animalId } = req.params;
      const file = req.files?.document;

      if (!name) {
        return res.status(400).json({ message: "Name is required" });
      }
      if (!animalRef) {
        return res.status(400).json({ message: "Animal is required" });
      }
      if (!file) {
        return res.status(400).json({ message: "File is required !" });
      }

      const animal = await Animal.findById(animalId);
      if (!animal) {
        return res.status(404).json({ message: "Animal not found" });
      }
      if (animal.userRef.toString() !== user._id.toString()) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      result = await cloudinary.uploader.upload(convertToBase64(file), {
        // Utilise le dossier Cloudinary dédié aux documents de l'animal
        asset_folder: getAnimalDocumentsFolder(user._id, animal._id),
      });

      const newDocument = new Document({
        // Utilise l'identifiant de l'animal vérifié côté backend
        animalRef: animal._id,
        name: name,
        publicId: result.public_id,
        url: result.secure_url,
      });

      await newDocument.save();
      return res.status(201).json({ message: "Document ajouté" });
    } catch (error) {
      console.error("Erreur ajout document :", error);

      // Supprime le fichier uniquement si l'upload a réussi
      if (result?.public_id) {
        try {
          await cloudinary.uploader.destroy(result.public_id);
        } catch (cleanupError) {
          console.error("Erreur nettoyage Cloudinary :", cleanupError.message);
        }
      }

      return res.status(500).json({ message: error.message });
    }
  },
);

// route consultation des documents :
router.get("/animal/documents/:animalId", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;
    const { animalId } = req.params;

    const animal = await Animal.findById(animalId);
    if (!animal) {
      return res.status(404).json({ message: "Animal not found" });
    }
    if (animal.userRef.toString() !== user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    const documentsList = await Document.find({
      animalRef: animalId,
    });
    return res.status(200).json(documentsList); // donnera un tableau d'objets => il faudra donc utiliser une flatlist pour afficher les documents côté Front
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// route suppresion d'un documents :
router.delete(
  "/animal/document/delete/:id",
  isAuthenticated,
  async (req, res) => {
    try {
      const user = req.user;
      const { id } = req.params;

      const documentToDelete = await Document.findById(id);
      if (!documentToDelete) {
        return res.status(404).json({ message: "Document not found" });
      }

      const animal = await Animal.findById(documentToDelete.animalRef);
      if (!animal) {
        return res.status(404).json({ message: "Animal not found" });
      }
      if (animal.userRef.toString() !== user._id.toString()) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      await cloudinary.uploader.destroy(documentToDelete.publicId);
      await documentToDelete.deleteOne();

      return res.status(200).json({ message: "Document supprimé" });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
);

module.exports = router;
