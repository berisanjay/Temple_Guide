const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const Temple = require("../models/Temple"); // your mongoose model
const checkApiKey = require('../middleware/checkApiKey');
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
router.post("/", checkApiKey,upload.single("pdf"), async (req, res) => {
  try {
    const { name, location, address, description, nearbyPlaces, rules } = req.body;

    const pdfPath = req.file ? "/uploads/" + req.file.filename : null;

    // Handle nearbyPlaces safely
    let nearby = [];
    if (nearbyPlaces) {
      try {
        nearby = JSON.parse(nearbyPlaces); // try JSON
      } catch (err) {
        nearby = []; // if parsing fails, just use empty array
      }
    }

    // Handle rules safely
    let rulesArray = [];
    if (rules) {
      try {
        rulesArray = JSON.parse(rules);
      } catch (err) {
        rulesArray = []; // default to empty if not valid JSON
      }
    }

    const newTemple = new Temple({
      name,
      location,
      address,
      description,
      nearbyPlaces: nearby,
      rules: rulesArray,
      pdfPath
    });

    const savedTemple = await newTemple.save();
    res.status(201).json(savedTemple);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }});

// GET all temples
router.get("/", async (req, res) => {
  try {
    const temples = await Temple.find();
    res.json(temples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET temples by search (location required, name optional)
// Example: /api/temples/search?location=tirupati&name=govindaraja
router.get("/search", async (req, res) => {
  try {
    const { name, location } = req.query;
    let query = {};

    // Match location (case-insensitive)
    if (location) {
      query.location = { $regex: new RegExp(location, "i") };
    }

    // Match name keywords (all must be present)
    if (name) {
      const keywords = name.split(" ").filter(Boolean);
      query.$and = keywords.map(kw => ({
        name: { $regex: new RegExp(kw, "i") }
      }));
    }

    const temples = await Temple.find(query);

    if (temples.length === 0) {
      return res.status(404).json({ message: "No temples found" });
    }

    res.json(temples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// DELETE temple by ID// DELETE temple by ID
router.delete("/:id",checkApiKey, async (req, res) => {
  try {
    const { id } = req.params;
    const temple = await Temple.findById(id);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found" });
    }

    // Delete PDF file if exists
    if (temple.pdfPath) {
      // remove leading "/" to make path.join work correctly
      const pdfFullPath = path.join(__dirname, "..", temple.pdfPath.replace(/^\//, ""));
      if (fs.existsSync(pdfFullPath)) {
        fs.unlinkSync(pdfFullPath);
      }
    }

    await temple.deleteOne(); // remove document from MongoDB
    res.json({ message: "Temple and PDF deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE PDF of a temple by ID
router.patch("/:id/pdf", checkApiKey,upload.single("pdf"), async (req, res) => {
  try {
    const { id } = req.params;
    const temple = await Temple.findById(id);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No PDF file uploaded" });
    }

    // Delete old PDF if exists
    if (temple.pdfPath) {
      const oldPdfPath = path.join(__dirname, "..", temple.pdfPath);
      if (fs.existsSync(oldPdfPath)) {
        fs.unlinkSync(oldPdfPath);
      }
    }

    // Update with new PDF
    temple.pdfPath = "/uploads/" + req.file.filename;
    const updatedTemple = await temple.save();

    res.json({ message: "PDF updated successfully", temple: updatedTemple });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
