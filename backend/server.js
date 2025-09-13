const express = require("express");
const mongoose = require("mongoose");  // only once
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const templeRoutes = require("./routes/temples");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// in server.js (main file)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// Routes
app.use("/api/temples", templeRoutes);
mongoose.connect("mongodb://127.0.0.1:27017/guide")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error(err));


// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
