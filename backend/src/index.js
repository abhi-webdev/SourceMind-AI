import dotenv from "dotenv"
dotenv.config()
import { generateResponse } from "./services/llm.service.js";



const output = await generateResponse("Explain RAG into simple sentence")

console.log(output);





// 5. Upgrade the embedding service
// Currently, our embedding service processes one text at a time. Now we need to support multiple chunks in batches.

// File: src/services/embedding.service.js