import { generateEmbedding } from "./embedding.service.js";
import { searchVectors } from "./vector.service.js";

export async function retrieveDocuments(userQuery, limit=5) {
    
    // convert question into embedding
    const queryVector = await generateEmbedding(userQuery)

    // Search similar document vector

    const result = await searchVectors(queryVector, limit)

    // formate receive document 
    return result.map(result => ({
        ...result.payload,
        id: result.id,
        score: result.score
    }))
}
