import {createHash, randomUUID} from "node:crypto"
import {chunkText} from "../utils/chunkText.js"
import {generateBatchEmbedding} from "./embedding.service.js"
import {storeVectors, findSourceByHash} from "./vector.service.js"

export async function indexDocuments(documents, sourceId=randomUUID()){
    //  1. Validate document 

    if(!Array.isArray(documents) || !documents.length) {
        throw new Error("No documents to index")
    }

    // Duplicate check (SHA-256) before chunking/embedding
    const combinedText = documents
        .map(doc => (doc.text || "").trim())
        .join("\n")
        .replace(/\s+/g, " ")
        .trim();

    if (!combinedText) {
        throw new Error("No valid text found in documents");
    }
    const contentHash = createHash("sha256").update(combinedText).digest("hex")

    const existingSource = await findSourceByHash(contentHash)

    if (existingSource) {
        return {
            sourceId: existingSource.sourceId,
            title: existingSource.title,
            sourceType: existingSource.sourceType,
            totalDocuments: documents.length,
            totalChunks: 0,
            duplicate: true,
            status: "duplicate",
            message: `"${existingSource.title}" is already indexed.`
        };
    }


    const allChunks = []

    // 2. chunk every document

    for(const document of documents) {
        if(!document.text?.trim()) {
            continue
        }

        if (!document.metadata?.title || !document.metadata?.sourceType) {
        throw new Error("Document metadata is missing 'title' or 'sourceType'");
    }

        const chunks = chunkText(document.text);

        for(const chunk of chunks) {
            allChunks.push({
                text:chunk,
                metadata : {
                    ...document.metadata,
                    sourceId: sourceId,
                    chunkIndex : allChunks.length
                }
            })
        }
    }

    if (!allChunks.length) {
        throw new Error("No valid chunks generated")
    }

    // 3. Extract chunk text

    const texts = allChunks.map(chunk => chunk.text)

    //4. Generate Batch Embedding
    const embeddings = await generateBatchEmbedding(texts)

    //  5. Validate Embeddings
    if (embeddings.length !== allChunks.length) {
        throw new Error("Embedding count mismatch");
    }

    const dimension = Number(process.env.EMBEDDING_DIMENSIONS) 

    for(const vector of embeddings){
        if(!Array.isArray(vector) || vector.length !== dimension || !vector.every(Number.isFinite)) {
            throw new Error("Invalid embedding vector");
        }
    }

    // 6. Prepare Qadrant points

    const points = allChunks.map((chunk, index) => ({
        id: randomUUID(),
        vector: embeddings[index],

        payload: {
            ...chunk.metadata,
            text: chunk.text,
            contentHash: contentHash,
            createdAt : new Date().toISOString()
        }
    }))

    // 7. store Vector

    await storeVectors(points)

    // 8. return indexing result

    return {
        sourceId: sourceId,
        title: documents[0].metadata.title,
        sourceType: documents[0].metadata.sourceType,
        totalDocuments: documents.length,
        totalChunks: allChunks.length,
        status: "indexed"
    }
}