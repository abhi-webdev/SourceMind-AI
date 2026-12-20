import qdrant from "../../config/qdrant.js"

const COLLECTION = process.env.QDRANT_COLLECTION
const DIMENSSION = Number(process.env.EMBEDDING_DIMENSIONS)

//  create a vector collections

export async function initializeCollection() {
    const result = await qdrant.collectionExists(COLLECTION)

    if (!result.exists) {
        await qdrant.createCollection(COLLECTION, {
            vectors: {
                size: DIMENSSION,
                distance: "Cosine"
            }
        })
        console.log("Qdrant collection created.");
    }
}

// store document embaddings 

export async function storeVectors(points) {
    await qdrant.upsert(COLLECTION, {
        wait: true,
        points: points
    })
}


//  search vector

export async function searchVectors(queryVector, limit=5) {
    const result = await qdrant.query(COLLECTION, {
        query: queryVector,
        limit: limit,
        with_payload: true
    })

    return result.points
}

// Delete all chunks belonging to the source

export async function deleteSource(sourceId) {
    await qdrant.delete(COLLECTION, {
        wait: true, 
        filter: {
            must: [
                {
                    key: "sourceId",
                    match : {
                        value: sourceId
                    }
                }
            ]
        }
    })
}