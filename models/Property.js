import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  city: { type: String, index: true },
  locality: String,
  price: { type: Number, index: true },
  propertyType: { type: String, enum: ["Apartment","House","Plot","Commercial","Office","Other"], default: "Apartment" },
  images: [String],
  bedrooms: Number,
  bathrooms: Number,
  areaSqFt: Number,
  listedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

// Create a text index for keyword search across title + description + locality
propertySchema.index({ title: "text", description: "text", locality: "text" });

export default mongoose.model("Property", propertySchema);
