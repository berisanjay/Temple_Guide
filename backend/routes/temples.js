import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";
import Temple from "../models/Temple.js";
import checkApiKey from "../middleware/checkApiKey.js";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads folder exists
const uploadFolder = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder, { recursive: true });

// Multer storage & file filter
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}.pdf`);
  },
});
const pdfFileFilter = (req, file, cb) => {
  file.mimetype === "application/pdf"
    ? cb(null, true)
    : cb(new Error("Only PDF files are allowed"));
};
const upload = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
});

// Helper: run Python script as a Promise
const runPythonEmbed = (scriptPath, pdfPath, templeId) => {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn("python", [scriptPath, pdfPath, templeId]);

    pythonProcess.stdout.on("data", (data) =>
      console.log(`Python stdout: ${data.toString()}`)
    );
    pythonProcess.stderr.on("data", (data) =>
      console.error(`Python stderr: ${data.toString()}`)
    );

    pythonProcess.on("close", (code) => {
      console.log(`embedPdf.py exited with code ${code}`);
      if (code === 0) resolve();
      else reject(new Error(`Python script exited with code ${code}`));
    });

    pythonProcess.on("error", (err) => reject(err));
  });
};

// POST create temple with PDF upload + Chroma embedding
router.post("/", checkApiKey, upload.single("pdf"), async (req, res) => {
  try {
    const { name, location, address, description, nearbyPlaces, rules } = req.body;

    // Parse nearbyPlaces and rules
    let parsedNearby = [];
    let parsedRules = [];
    try {
      parsedNearby =
        typeof nearbyPlaces === "string" ? JSON.parse(nearbyPlaces) : nearbyPlaces || [];
      parsedRules = typeof rules === "string" ? JSON.parse(rules) : rules || [];
    } catch (err) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid JSON in nearbyPlaces or rules" });
    }

    // Create temple document and save immediately
    const newTemple = new Temple({
      name: name.trim(),
      location: location.trim(),
      address,
      description,
      nearbyPlaces: parsedNearby,
      rules: parsedRules,
      pdfPath: req.file ? `/uploads/${req.file.filename}` : null,
      embeddingCollection: req.file ? `temple_${Date.now()}` : null, // Temporary collection name
    });

    const savedTemple = await newTemple.save();

    // If PDF uploaded, run Python script to embed
    if (req.file) {
      const scriptPath = path.join(__dirname, "../services/embedPdf.py"); // <- Make sure this path is correct
      const fullPdfPath = path.resolve(uploadFolder, req.file.filename);

      runPythonEmbed(scriptPath, fullPdfPath, savedTemple._id.toString())
        .then(() => console.log(`PDF embedded for temple ${savedTemple._id}`))
        .catch((err) => console.error("Error embedding PDF:", err));
    }

    // Respond immediately; embedding happens in background
    res.status(201).json({ success: true, data: savedTemple });
  } catch (err) {
    console.error("Error creating temple:", err);
    res.status(500).json({ success: false, error: "Failed to create temple" });
  }
});

// GET search temples
router.get("/search", async (req, res) => {
  try {
    const { name, location } = req.query;
    const query = {};

    if (location) query.location = { $regex: location, $options: "i" };
    if (name)
      query.$or = [
        { name: { $regex: name, $options: "i" } },
        { description: { $regex: name, $options: "i" } },
      ];

    const temples = await Temple.find(query);
    if (!temples.length)
      return res
        .status(404)
        .json({ success: false, error: "No temples found" });

    res.json({ success: true, data: temples });
  } catch (err) {
    console.error("Error searching temples:", err);
    res.status(500).json({ success: false, error: "Failed to search temples" });
  }
});

export default router;
