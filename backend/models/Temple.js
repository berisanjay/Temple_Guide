// models/Temple.js
import mongoose from "mongoose";

const nearbyPlaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    googleMapsLink: {
      type: String,
      required: true,
      trim: true,
      match: /^https?:\/\/(www\.)?google\.[a-z.]+\/maps/i,
    },
  },
  { _id: false }
);

const templeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    description: { type: String, trim: true },
    pdfPath: { type: String, trim: true },

    nearbyPlaces: [
  {
    name: { type: String, required: true },
    googleMapsLink: { type: String, required: false } // remove regex
  }
]
,

    rules: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.every((r) => typeof r === "string" && r.trim() !== ""),
        message: "Each rule must be a non-empty string",
      },
    },
  },
  { timestamps: true }
);

// text index for faster name/location search
templeSchema.index({ name: "text", location: "text" });

const Temple = mongoose.model("Temple", templeSchema);
export default Temple;
