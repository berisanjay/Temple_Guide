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
        name: { type: String, required: true },
        googleMapsLink: { type: String, required: true }
      }
    ],
    default: [], // always an array
    validate: {
      validator: function(arr) {
        return Array.isArray(arr);
      },
      message: "nearbyPlaces must be a valid array"
    }
  },
  rules: {
    type: [String],
    default: [],
    validate: {
      validator: function(arr) {
        return Array.isArray(arr);
      },
      message: "rules must be a valid array"
    }
  }
}, { timestamps: true });

module.exports = mongoose.model("Temple", templeSchema);
