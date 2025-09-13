const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const Temple = require("../models/Temple"); // your mongoose model

// Ensure uploads folder exists
const uploadFolder = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

// Multer storage setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadFolder); // store files in uploads folder
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname); // unique filename
  }
});

const upload = multer({ storage });

// POST temple with PDF
router.post("/", upload.single("pdf"), async (req, res) => {
  try {
    const { name, location, address, description, nearbyPlaces } = req.body;
    const pdfPath = req.file ? "/uploads/" + req.file.filename : null;

    const newTemple = new Temple({
      name,
      location,
      address,
      description,
      pdfPath,
      // If nearbyPlaces is provided, parse it, otherwise default to []
      nearbyPlaces: nearbyPlaces ? JSON.parse(nearbyPlaces) : []
    });

    const savedTemple = await newTemple.save();
    res.status(201).json(savedTemple);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// GET all temples
router.get("/", async (req, res) => {
  try {
    const temples = await Temple.find();
    res.json(temples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// GET temples by location (e.g., Tirupati)
router.get("/location/:place", async (req, res) => {
  try {
    const { place } = req.params;
    const temples = await Temple.find({ location: place });

    if (temples.length === 0) {
      return res.status(404).json({ message: "No temples found in this location" });
    }

    res.json(temples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
