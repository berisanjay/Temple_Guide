const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

const app = express();

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Default route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Middleware
app.use(cors());
app.use(express.json());

// Uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
const templesRoutes = require("./routes/temples");
const askRoutes = require("./routes/ask");

app.use("/api/temples", templesRoutes);
app.use("/ask", askRoutes);

// MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/guide")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error(err));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
