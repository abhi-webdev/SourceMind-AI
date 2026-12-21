import qdrant from "../../config/qdrant.js"

const COLLECTION = (process.env.QDRANT_COLLECTION || "sourcemind").trim();
const DIMENSSION = Number(process.env.EMBEDDING_DIMENSIONS)

// Create vector collection + required payload indexes for Qdrant Cloud
export async function initializeCollection() {
    const result = await qdrant.collectionExists(COLLECTION);

    if (!result.exists) {
        await qdrant.createCollection(COLLECTION, {
            vectors: {
                size: DIMENSSION,
                distance: "Cosine",
            },
        });
        console.log(`Qdrant collection "${COLLECTION}" created.`);
    }

    // Ensure keyword indexes exist for filtered queries/deletes on Qdrant Cloud
    for (const field of ["contentHash", "sourceId"]) {
        try {
            await qdrant.createPayloadIndex(COLLECTION, {
                field_name: field,
                field_schema: "keyword",
                wait: true,
            });
            console.log(`Payload index ensured for "${field}".`);
        } catch (err) {
            // Safe to ignore if the index already exists
            console.warn(`Index "${field}" note:`, err?.message || err);
        }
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

export async function searchVectors(queryVector, limit=5, filter=null) {
    const queryOptions = {
        query: queryVector,
        limit: limit,
        with_payload: true
    }

    if(filter) {
        queryOptions.filter = filter
    }

    const results = await qdrant.query(COLLECTION, queryOptions) 

    return results.points
}

export async function listSources() {
    const sourceMap = new Map()
    let offset = null

    do {
        const response = await qdrant.scroll(COLLECTION, {
            limit: 100,
            offset: offset,
            with_payload: true,
            with_vector: false
        })

        for(const point of response.points){
            const payload = point.payload || {}
            const sourceId = payload.sourceId;

            if (!sourceId) continue;

            if (!sourceMap.has(sourceId)) {
                sourceMap.set(sourceId, {
                    sourceId,
                    title: payload.title || "Untitled",
                    sourceType: payload.sourceType || "unknown",
                    sourceUrl: payload.sourceUrl || null,
                    createdAt: payload.createdAt || null,
                    chunkCount: 0
                });
            }

            sourceMap.get(sourceId).chunkCount += 1;
        }

        offset = response.next_page_offset
    } while (offset !== null && offset !== undefined);

    return Array.from(sourceMap.values());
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


// Check if a source with the same contentHash already exists
export async function findSourceByHash(contentHash) {
    const response = await qdrant.scroll(COLLECTION, {
        filter: {
            must: [
                {
                    key: "contentHash",
                    match: {
                        value: contentHash
                    }
                }
            ]
        },
        limit: 1,
        with_payload: true,
        with_vector: false
    });

    if (response.points && response.points.length > 0) {
        return response.points[0].payload;
    }

    return null;
}