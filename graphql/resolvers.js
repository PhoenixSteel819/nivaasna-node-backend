import Property from "../models/Property.js";

export const resolvers = {
  Query: {
    properties: async (_, args, { req, redisClient }) => {
      const { city, minPrice, maxPrice, propertyType, q, page = 1, limit = 12, sort = "-createdAt" } = args;
      const skip = (page - 1) * limit;
      const filter = {};
      if (city) filter.city = city;
      if (propertyType) filter.propertyType = propertyType;
      if (minPrice || maxPrice) filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
      if (q) filter.$text = { $search: q };

      const cacheKey = `gql:properties:${JSON.stringify({ filter, page, limit, sort })}`;
      if (redisClient) {
        const cached = await redisClient.get(cacheKey);
        if (cached) return JSON.parse(cached);
      }

      const props = await Property.find(filter)
        .populate("listedBy", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit);

      if (redisClient) await redisClient.setEx(cacheKey, 60, JSON.stringify(props));
      return props;
    },

    property: async (_, { id }) => {
      return await Property.findById(id).populate("listedBy", "name email");
    }
  },

  Mutation: {
    addProperty: async (_, { input }, { req }) => {
      if (!req.user) throw new Error("Not authenticated");
      const data = { ...input, listedBy: req.user._id };
      const property = await Property.create(data);
      return await property.populate("listedBy", "name email").execPopulate();
    }
  }
};
