import express from "express"
import cors from "cors";
import dotenv from "dotenv";
import { initializeCollection } from "./services/vector.service.js";
import sourceRoutes from "./routes/source.routes.js";
import chatRoutes from "./routes/chat.routes.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "SourceMind AI Backend" });
});

app.use("/api/sources", sourceRoutes)
app.use("/api/chat", chatRoutes)

async function startServer() {
    await initializeCollection();
    app.listen(PORT, () => {
        console.log(`SourceMind AI API running at http://localhost:${PORT}`);
    });
}

startServer().catch(error => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
});