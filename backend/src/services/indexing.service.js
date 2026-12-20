import {randomUUID} from "node:crypto"
import {chunkText} from "../utils/chunkText.js"
import {generateBatchEmbedding} from "./embedding.service.js"
import {storeVectors} from "./vector.service.js"

export async function indexDocument({text, title, sourceType= "text", sourceUrl = null}) {
    if(typeof text != "string" || !text.trim()){
        throw new Error("Document content is empty");
    }

    const sourceId = randomUUID()

    // 1. split document into chunks
    const chunks = chunkText(text)
    
    // 2. Generate Embedding 
    const embeddings = await generateBatchEmbedding(chunks)

    // 3. prepare Qdrant points

    const points = chunks.map((chunk, index) => ({
        id : randomUUID(),
        vector: embeddings[index],

        payload: {
            sourceId: sourceId,
            title: title,
            sourceType: sourceType,
            sourceUrl: sourceUrl,
            chunkIndex: index,
            text: chunk,
            createdAt: new Date().toISOString()
        }
    }))

    // 4. Store Vector 

    await storeVectors(points)

    return {
        sourceId: sourceId,
        title : title,
        totalChunks: chunks.length,
        status: "indexed"
    }
}