const router = express.Router();
const express = require("express");
const isAuthenticated = require("../isAuthenticated");

const app = express();
app.use(express.json());

// route consultation profil :
router.get("/user/:id", isAuthenticated, async (req, res) => {
  try {
    const userDetails = await User.findById(req.params.id);
    return res.status(200).json(userDetails);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// route modification profil :
router.put("/user/update/:id", isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (req.body.name) {
      user.name = req.body.name;
    }
    if (req.body.email) {
      user.email = req.body.email;
    }
    await user.save();
    return res.status(200).json({ message: "Informations mises à jour !" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
