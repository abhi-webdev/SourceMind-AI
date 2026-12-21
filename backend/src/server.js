import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { initializeCollection } from "./services/vector.service.js";
import sourceRoutes from "./routes/source.routes.js";
import chatRoutes from "./routes/chat.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "SourceMind AI Backend" });
});

app.use("/api/sources", sourceRoutes);
app.use("/api/chat", chatRoutes);

// Return JSON for unknown API routes instead of Express's default HTML 404 page
app.use("/api", (req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Return JSON for unhandled/multer errors instead of an HTML 500 page
app.use((err, req, res, next) => {
  console.error("API Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

async function startServer() {
  await initializeCollection();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SourceMind AI API running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});