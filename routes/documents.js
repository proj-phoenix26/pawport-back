const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");
const Document = require("../models/Document");
const cloudinary = require("cloudinary").v2;

const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

// route d'ajout d'un document :
router.post("/animal/document/add", isAuthenticated, async (req, res) => {
  try {
    const { name, animalRef } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }
    if (!animalRef) {
      return res.status(400).json({ message: "Animal is required" });
    }

    const newDocument = new Document({
      animalRef: animalRef,
      name: name,
    });
    if (req.files) {
      const document = req.files.document;

      const result = await cloudinary.uploader.upload(
        convertToBase64(document),
        {
          folder: `document/${newDocument._id}`,
        },
      );
      ((newDocument.publicId = result.public_id),
        (newDocument.url = result.secure_url),
        await newDocument.save());
    }
    await newDocument.save();
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// route consultation des documents :
router.get("/animal/document/:id", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;
    const documentsList = await Document.find({
      animalRef: { $in: animalIds },
    });
    return res.status(200).json(documentsList);
    // if (user._id !== animalDetails.userRef) {
    //   return res.status(400).json("Unauthorized !");
    // } else {
    //   return res.status(200).json();
    // }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
