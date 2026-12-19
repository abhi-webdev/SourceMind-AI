import openai from "../../config/openai.js";

const MODEL = process.env.EMBEDDING_MODEL
const DIMENSIONS = Number(process.env.EMBEDDING_DIMENSIONS)


//  convert user question into the vector
export async function generateEmbedding(text) {
    const response = await openai.embeddings.create({
        model: MODEL,
        input: text,
        dimensions: DIMENSIONS
    })

    return response.data[0].embedding
}

// convert document chunks into vector

export async function generateBatchEmbedding(texts, batchSize = 20) {
    const embeddings = []
    for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize)

        const response = await openai.embeddings.create({
            model: MODEL,
            input: batch,
            dimensions: DIMENSIONS
        })

        const vectors = response.data.sort((a, b) => a.index - b.index).map(item => item.embedding)

        embeddings.push(...vectors)
    }

    return embeddings
}