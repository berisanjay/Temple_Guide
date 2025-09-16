// routes/temples.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Temple from "../models/Temple.js";
import checkApiKey from "../middleware/checkApiKey.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ensure uploads folder exists
const uploadFolder = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

// multer storage & fileFilter (allow only PDF)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

function pdfFileFilter(req, file, cb) {
  const isPdf = file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return cb(new Error("Only PDF files are allowed"));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

// helper: parse JSON if needed
function parseMaybeJSON(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return parsed;
    } catch {
      // if it's a comma-separated list, optionally split
      return [];
    }
  }
  return [];
}

// POST create temple (with optional PDF)
router.post("/", checkApiKey, upload.single("pdf"), async (req, res) => {
  try {
    const { name, location, address, description } = req.body;
    let { nearbyPlaces, rules } = req.body;

    if (!name || !String(name).trim() || !location || !String(location).trim()) {
      return res.status(400).json({ error: "Name and location are required" });
    }

    nearbyPlaces = parseMaybeJSON(nearbyPlaces);
    rules = parseMaybeJSON(rules);

    const pdfPath = req.file ? `/uploads/${req.file.filename}` : null;

    const newTemple = new Temple({
      name: String(name).trim(),
      location: String(location).trim(),
      address: address ? String(address).trim() : undefined,
      description: description ? String(description).trim() : undefined,
      nearbyPlaces,
      rules,
      pdfPath,
    });

    const savedTemple = await newTemple.save();
    res.status(201).json(savedTemple);
  } catch (err) {
    console.error("Create temple error:", err);
    res.status(500).json({ error: "Failed to create temple" });
  }
});

// GET all temples
router.get("/", async (req, res) => {
  try {
    const temples = await Temple.find().sort({ createdAt: -1 });
    res.json(temples);
  } catch (err) {
    console.error("Get temples error:", err);
    res.status(500).json({ error: "Failed to fetch temples" });
  }
});

// GET search (by name keywords and/or location)
router.get("/search", async (req, res) => {
  try {
    const { name, location } = req.query;
    const query = {};

    if (location) {
      query.location = { $regex: new RegExp(location, "i") };
    }

    if (name) {
      const keywords = String(name).split(/\s+/).filter(Boolean);
      if (keywords.length > 0) {
        query.$and = keywords.map((kw) => ({ name: { $regex: new RegExp(kw, "i") } }));
      }
    }

    const temples = await Temple.find(query);
    if (!temples || temples.length === 0) {
      return res.status(404).json({ error: "No temples found" });
    }
    res.json(temples);
  } catch (err) {
    console.error("Search temples error:", err);
    res.status(500).json({ error: "Failed to search temples" });
  }
});

// DELETE temple (and its PDF) by id
router.delete("/:id", checkApiKey, async (req, res) => {
  try {
    const { id } = req.params;
    const temple = await Temple.findById(id);
    if (!temple) return res.status(404).json({ error: "Temple not found" });

    // remove PDF if exists
    if (temple.pdfPath) {
      const pdfFullPath = path.join(__dirname, "..", temple.pdfPath.replace(/^\//, ""));
      if (fs.existsSync(pdfFullPath)) {
        fs.unlinkSync(pdfFullPath);
      }
    }

    await temple.deleteOne();
    res.json({ message: "Temple and PDF (if any) deleted successfully" });
  } catch (err) {
    console.error("Delete temple error:", err);
    res.status(500).json({ error: "Failed to delete temple" });
  }
});

// PATCH update PDF for a temple
router.patch("/:id/pdf", checkApiKey, upload.single("pdf"), async (req, res) => {
  try {
    const { id } = req.params;
    const temple = await Temple.findById(id);
    if (!temple) return res.status(404).json({ error: "Temple not found" });

    if (!req.file) return res.status(400).json({ error: "No PDF uploaded" });

    // delete old pdf if present
    if (temple.pdfPath) {
      const oldPdfPath = path.join(__dirname, "..", temple.pdfPath.replace(/^\//, ""));
      if (fs.existsSync(oldPdfPath)) {
        fs.unlinkSync(oldPdfPath);
      }
    }

    temple.pdfPath = `/uploads/${req.file.filename}`;
    const updatedTemple = await temple.save();
    res.json({ message: "PDF updated successfully", temple: updatedTemple });
  } catch (err) {
    console.error("Update PDF error:", err);
    res.status(500).json({ error: "Failed to update PDF" });
  }
});

export default router;
