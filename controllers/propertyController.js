import Property from "../models/Property.js";
import redisClient from "../config/redis.js";

// Helper to build cache key
const cacheKeyFor = (q) => `properties:${JSON.stringify(q)}`;

/**
 * REST: GET /api/properties
 * Query params: city, minPrice, maxPrice, propertyType, q (keywords), page, limit, sort
 */
export const getProperties = async (req, res) => {
  try {
    const {
      city, minPrice, maxPrice, propertyType, q, page = 1, limit = 12, sort = "-createdAt"
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build Mongo query
    const filter = {};
    if (city) filter.city = city;
    if (propertyType) filter.propertyType = propertyType;
    if (minPrice || maxPrice) filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
    if (q) filter.$text = { $search: q };

    const cacheKey = cacheKeyFor({ filter, page, limit, sort });
    // Try Redis cache
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const properties = await Property.find(filter)
      .populate("listedBy", "name email")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    // Cache for 60 seconds (adjust as needed)
    await redisClient.setEx(cacheKey, 60, JSON.stringify(properties));

    res.json(properties);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export const addProperty = async (req, res) => {
  try {
    const data = { ...req.body, listedBy: req.user._id };
    const property = await Property.create(data);
    // Optionally invalidate related cache (simple approach: flush keys prefix)
    const keys = await redisClient.keys("properties:*");
    if (keys.length) await Promise.all(keys.map(k => redisClient.del(k)));

    res.json(property);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
