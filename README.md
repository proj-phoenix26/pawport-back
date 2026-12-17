# Pawport Back

API REST du projet Pawport développée avec Node.js, Express et MongoDB.

Elle gère l'authentification, les utilisateurs, les animaux, les passeports, les soins, les rappels, les documents, les vétérinaires et les espèces.

## Stack technique

- Node.js
- Express 5
- MongoDB
- Mongoose 9
- Argon2
- dotenv
- CORS
- express-fileupload
- Cloudinary
- Axios
- Geoapify

## Prérequis

- Node.js 20 ou supérieur
- npm
- MongoDB local ou MongoDB Atlas
- Compte Cloudinary
- Clé API Geoapify

## Installation

```bash
cd pawport-back
npm install
```

## Configuration

Créez un fichier `.env` à la racine de `pawport-back` :

```env
PORT=3000
MONGODB_URI=mongodb+srv://<utilisateur>:<mot-de-passe>@<cluster>/<base>

CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>

GEOPIFY_API_KEY=<geoapify-api-key>
```

Variables utilisées par l'application :

| Variable | Description |
| --- | --- |
| `PORT` | Port du serveur, `3000` par défaut |
| `MONGODB_URI` | URI de connexion MongoDB |
| `CLOUDINARY_CLOUD_NAME` | Nom du cloud Cloudinary |
| `CLOUDINARY_API_KEY` | Clé API Cloudinary |
| `CLOUDINARY_API_SECRET` | Secret API Cloudinary |
| `GEOPIFY_API_KEY` | Clé API Geoapify |

Ne commitez jamais le fichier `.env` ni les clés API.

## Lancement

Mode développement avec surveillance des fichiers :

```bash
npm run dev
```

Mode serveur standard :

```bash
npm start
```

Le serveur écoute par défaut sur `http://localhost:3000`.

## Health check

```http
GET /healthz
```

Réponse attendue lorsque MongoDB est connecté :

```text
200 OK
```

## Architecture

```text
pawport-back/
├── constants/           constantes métier
├── helpers/             helpers Cloudinary
├── middlewares/         authentification et validation
├── models/              modèles Mongoose
├── routes/              routes Express
├── utils/               utilitaires
└── index.js             configuration du serveur
```

## Modèles MongoDB

L'application utilise les modèles suivants :

- `User`
- `Animal`
- `Species`
- `Veterinary`
- `Treatment`
- `Reminder`
- `Document`

Les identifiants animaux, soins et rappels sont reliés entre eux par des références Mongoose.

## Authentification

Les mots de passe sont hachés avec Argon2id.

Lors de l'inscription ou de la connexion :

1. un token aléatoire de 32 caractères est généré
2. une version hachée avec SHA-256 est enregistrée en base
3. le token brut est renvoyé au frontend
4. le token expire après sept jours

Les routes protégées attendent :

```http
Authorization: Bearer <token>
```

Le middleware `isAuthenticated` vérifie le format du token, sa présence en base et sa date d'expiration.

## Routes principales

### Utilisateurs

| Méthode | Route | Authentification | Description |
| --- | --- | --- | --- |
| `POST` | `/user/signup` | Non | Inscription |
| `POST` | `/user/signin` | Non | Connexion |
| `POST` | `/user/logout` | Oui | Déconnexion |
| `GET` | `/user` | Oui | Profil utilisateur |
| `PUT` | `/user/update` | Oui | Modification du profil |
| `PUT` | `/user/update/password` | Oui | Modification du mot de passe |
| `DELETE` | `/user/delete` | Oui | Suppression du compte |

### Animaux

| Méthode | Route | Authentification | Description |
| --- | --- | --- | --- |
| `GET` | `/animals` | Oui | Liste des animaux |
| `POST` | `/animal/add` | Oui | Ajout d'un animal |
| `GET` | `/animal/passport/:id` | Oui | Passeport d'un animal |
| `PUT` | `/passeport/update/:id` | Oui | Modification du passeport |
| `PUT` | `/archive/animal/:id` | Oui | Archivage ou restauration |

### Espèces et accueil

| Méthode | Route | Authentification | Description |
| --- | --- | --- | --- |
| `GET` | `/species` | Non | Liste des espèces |
| `GET` | `/home` | Oui | Informations du tableau de bord |

### Soins et rappels

| Méthode | Route | Authentification | Description |
| --- | --- | --- | --- |
| `GET` | `/treatments/:animalId` | Oui | Liste des soins d'un animal |
| `POST` | `/treatment` | Oui | Ajout d'un soin |
| `GET` | `/reminders` | Oui | Liste des rappels |
| `DELETE` | `/reminder/:id` | Oui | Suppression d'un rappel |

### Documents

| Méthode | Route | Authentification | Description |
| --- | --- | --- | --- |
| `POST` | `/animal/:animalId/document/add` | Oui | Ajout d'un document |
| `GET` | `/animal/documents/:animalId` | Oui | Liste des documents |
| `DELETE` | `/animal/document/delete/:id` | Oui | Suppression d'un document |

Les uploads sont envoyés à Cloudinary. Les dossiers sont associés à l'utilisateur et à l'animal.

### Vétérinaires

| Méthode | Route | Authentification | Description |
| --- | --- | --- | --- |
| `GET` | `/veterinary` | Oui | Recherche avec Geoapify |
| `POST` | `/veterinary/add` | Oui | Ajout ou association d'un vétérinaire |

La recherche peut utiliser :

- une ville pour une recherche géocodée en France
- une longitude et une latitude pour une recherche par géolocalisation

Le rayon de recherche est limité à 5 km.

## Sécurité et accès aux données

- les données sont isolées par utilisateur grâce à `req.user`
- les animaux sont vérifiés avant les modifications
- les documents sont vérifiés avant leur consultation ou suppression
- les rappels et soins sont limités aux animaux du propriétaire connecté
- les mots de passe ne sont pas stockés en clair
- les tokens sont hachés en base

## Gestion des erreurs

Les réponses d'erreur utilisent généralement une structure JSON :

```json
{
  "message": "Description de l'erreur"
}
```

Les codes HTTP courants sont :

- `400` : données invalides
- `401` : authentification requise ou token invalide
- `403` : accès interdit
- `404` : ressource introuvable
- `409` : conflit, notamment email déjà utilisé
- `500` : erreur interne du serveur

## Scripts disponibles

```bash
npm run dev     # serveur avec rechargement automatique
npm start       # serveur Node.js
npm test        # aucun test automatisé configuré actuellement
```
