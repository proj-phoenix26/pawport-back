const express = require("express");
const router = express.Router();
const axios = require("axios");
const isAuthenticated = require("../middlewares/isAuthenticated");

const API_KEY = process.env.GEOPIFY_API_KEY;
const radius = 5000;

const Animal = require("../models/Animal");
const Veterinary = require("../models/Veterinary");

router.get("/veterinary", isAuthenticated, async (req, res) => {
  try {
    // Récupération des querys du front
    const { city, longitude, latitude } = req.query;

    // Variables qui contiendront les coordonnées de recherche
    let searchLongitude;
    let searchLatitude;

    // Si une ville est renseignée, on recherche d'abord ses coordonnées
    if (city) {
      const cityResponse = await axios.get(
        "https://api.geoapify.com/v1/geocode/search",
        {
          params: {
            text: city,
            type: "city",
            format: "json",
            filter: "countrycode:fr",
            apiKey: API_KEY,
          },
        },
      );

      // Vérification que la ville existe dans les résultats
      if (!cityResponse.data.results.length) {
        return res.status(200).json([]);
      }

      // Récupération de la longitude et de la latitude de la ville
      searchLongitude = cityResponse.data.results[0].lon;
      searchLatitude = cityResponse.data.results[0].lat;
    } else {
      // Si aucune ville n'est renseignée, on utilise la géolocalisation du front
      searchLongitude = longitude;
      searchLatitude = latitude;
    }

    const geoLocationResponse = await axios.get(
      "https://api.geoapify.com/v2/places",
      {
        params: {
          categories: "pet.veterinary",
          apiKey: API_KEY,
          // Délimitation de la zone de recherche avec un rayon de 5 km
          filter: `circle:${searchLongitude},${searchLatitude},${radius}`,
          // Priorise les résultats les plus proches des coordonnées
          bias: `proximity:${searchLongitude},${searchLatitude}`,
          limit: 50,
        },
      },
    );

    // Transformation des résultats Geoapify en objets adaptés au front
    const veterinaryResults = geoLocationResponse.data.features.map(
      (element) => ({
        name: element.properties.name,
        country: element.properties.country,
        city: element.properties.city,
        postcode: element.properties.postcode,
        address: element.properties.formatted,
        longitude: element.properties.lon,
        latitude: element.properties.lat,
        distance: element.properties.distance,
        email: element.properties.datasource?.raw?.email || null,
        phone: element.properties.datasource?.raw?.phone || null,
      }),
    );

    res.status(200).json(veterinaryResults);
  } catch (error) {
    res.status(500).json({ message: "Erreur API vétérinaires" });
  }
});

router.post("/veterinary/add", isAuthenticated, async (req, res) => {
  try {
    const user = req.user;

    // Récupération des informations envoyées par le front
    const {
      animalRef,
      officeName,
      firstName,
      lastName,
      address,
      email,
      phoneNumber,
    } = req.body;

    // Recherche de l'animal appartenant à l'utilisateur connecté
    const animal = await Animal.findOne({ userRef: user._id, _id: animalRef });

    // Vérification que l'animal existe et appartient bien à cet utilisateur
    if (!animal) {
      return res.status(404).json({ message: "Animal introuvable" });
    }

    // Recherche d'un vétérinaire déjà enregistré
    let veterinary = await Veterinary.findOne({
      officeName,
      firstName: firstName?.trim() || null,
      lastName: lastName?.trim() || null,
    });

    // 200 si le vétérinaire existe déjà, 201 si un nouveau document est créé
    let status = 200;

    // Création du vétérinaire uniquement s'il n'existe pas
    if (!veterinary) {
      veterinary = new Veterinary({
        officeName,
        firstName: firstName?.trim() || null,
        lastName: lastName?.trim() || null,
        address,
        email,
        phoneNumber,
      });

      await veterinary.save();

      status = 201;
    }

    // Association de l'identifiant du vétérinaire à l'animal
    animal.veterinaryRef = veterinary._id;

    await animal.save();

    // Retourne le vétérinaire associé avec le statut HTTP correspondant
    res.status(status).json({ veterinary: veterinary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
