import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { ApolloServer } from "apollo-server-express";
import jwt from "jsonwebtoken";

import connectDB from "./config/db.js";
import redisClient from "./config/redis.js";

import authRoutes from "./routes/authRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

import { typeDefs } from "./graphql/schema.js";
import { resolvers } from "./graphql/resolvers.js";
import User from "./models/User.js";

dotenv.config();
await connectDB();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/upload", uploadRoutes);

// Basic ping
app.get("/", (req, res) => res.send("Real Estate API running"));

// Socket.io
io.on("connection", (socket) => {
  console.log("📡 New client connected:", socket.id);

  socket.on("new-property", (data) => io.emit("property-added", data));

  socket.on("disconnect", () => console.log("❌ Client disconnected"));
});

// Apollo Server setup
const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
  context: async ({ req }) => {
    // Attach Redis client for resolvers
    // Parse token and attach user if present
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");
        req.user = user; // used in resolvers
      } catch (err) {
        // ignore invalid token (resolvers will throw if needed)
      }
    }
    return { req, redisClient };
  }
});

await apolloServer.start();
apolloServer.applyMiddleware({ app, path: "/graphql" });

// Start server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📭 GraphQL at http://localhost:${PORT}/graphql`);
});
