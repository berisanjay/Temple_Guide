import express from "express";
import multer from "multer";
import { addPdfToChroma } from "../services/chromaPdf.js"; // Node.js or Python bridge
import Temple from "../models/Temple.js";

const router = express.Router();

// Use memory storage: PDFs stay in RAM as Buffer
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/:templeId", upload.single("pdf"), async (req, res) => {
  try {
    const { templeId } = req.params;
    const file = req.file;

    if (!file) return res.status(400).json({ error: "PDF file required" });

    // Find temple in DB
    const temple = await Temple.findById(templeId);
    if (!temple) return res.status(404).json({ error: "Temple not found" });

    /**
     * addPdfToChroma should be updated to accept a Buffer instead of a file path.
     * Example: addPdfToChroma(file.buffer, templeId);
     */
    const collectionName = await addPdfToChroma(file.buffer, templeId);

    // Save collection name to temple document
    temple.embeddingCollection = collectionName;
    await temple.save();

    res.json({ message: "PDF embedded and stored in Chroma", collectionName });
  } catch (err) {
    console.error("PDF upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
