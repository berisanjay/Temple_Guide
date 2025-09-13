const Temple = require("../models/Temple");

// Get temples with search
exports.getTemples = async (req, res) => {
  try {
    const { name, location } = req.query;
    let query = {};

    if (name) query.name = { $regex: name, $options: "i" };
    if (location) query.location = { $regex: location, $options: "i" };

    const temples = await Temple.find(query);
    res.json(temples);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get temple by ID
exports.getTempleById = async (req, res) => {
  try {
    const temple = await Temple.findById(req.params.id);
    if (!temple) return res.status(404).json({ message: "Temple not found" });
    res.json(temple);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add a new temple
exports.addTemple = async (req, res) => {
  try {
    const { name, location, address, description, nearbyPlaces } = req.body;
    const pdfPath = req.file ? `/uploads/${req.file.filename}` : null;

    const temple = new Temple({
      name,
      location,
      address,
      description,
      pdfPath,
      nearbyPlaces: JSON.parse(nearbyPlaces || "[]")
    });

    await temple.save();
    res.json(temple);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
