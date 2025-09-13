const mongoose = require("mongoose");
const templeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  address: String,
  description: String,
  pdfPath: String,
  nearbyPlaces: {
    type: [
      {
        name: String,
        googleMapsLink: String
      }
    ],
    default: []   // 👈 if nothing sent, it becomes empty array automatically
  }
}, { timestamps: true });


module.exports = mongoose.model("Temple", templeSchema);
