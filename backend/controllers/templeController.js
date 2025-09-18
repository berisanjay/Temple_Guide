const Temple = require("../models/Temple");
const { spawn } = require("child_process");
const path = require("path");

// Add a new temple with optional PDF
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

    // If PDF uploaded, call Python script to embed PDF
    if (pdfPath) {
      const scriptPath = path.join(__dirname, "../python/embedPdf.py");
      const fullPdfPath = path.join(__dirname, "..", pdfPath);

      const pythonProcess = spawn("python", [scriptPath, fullPdfPath, temple._id]);

      pythonProcess.stdout.on("data", (data) => {
        console.log(`Python stdout: ${data}`);
      });

      pythonProcess.stderr.on("data", (data) => {
        console.error(`Python stderr: ${data}`);
      });

      pythonProcess.on("close", (code) => {
        console.log(`embedPdf.py exited with code ${code}`);
      });
    }

    res.json(temple);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
