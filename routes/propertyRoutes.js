import express from "express";
import { getProperties, addProperty } from "../controllers/propertyController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * GET /api/properties
 * Query params: city, minPrice, maxPrice, propertyType, q, page, limit, sort
 */
router.get("/", getProperties);

/**
 * POST /api/properties  (protected)
 * JSON body: title, description, city, locality, price, propertyType, images[], bedrooms, bathrooms, areaSqFt
 */
router.post("/", protect, addProperty);

export default router;
