// Construit le chemin Cloudinary de la photo du propriétaire
const getUserAvatarFolder = (userId) => {
  return `pawport/users/${userId}/avatar`;
};

// Construit le chemin Cloudinary de la photo de l'animal lié à un propriétaire
const getAnimalAvatarFolder = (userId, animalId) => {
  return `pawport/users/${userId}/animals/${animalId}/avatar`;
};

// Construit le chemin Cloudinary du document lié à l'animal
const getAnimalDocumentsFolder = (userId, animalId) => {
  return `pawport/users/${userId}/animals/${animalId}/documents`;
};

module.exports = {
  getUserAvatarFolder,
  getAnimalAvatarFolder,
  getAnimalDocumentsFolder,
};
