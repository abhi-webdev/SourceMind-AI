import { generateEmbedding } from "../services/embedding.service.js";

const text = "RAG retrieves relevant information from external sources."

const embedding = await generateEmbedding(text)

console.log(`Original Text : ${text}`);
console.log(`Embedding: ${embedding}`);
console.log(`Total Dimension : ${embedding.length}`);
console.log(`Data Type : ${typeof embedding[0]}`);



