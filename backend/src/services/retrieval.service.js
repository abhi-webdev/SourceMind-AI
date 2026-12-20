import { generateEmbedding } from './embedding.service.js';
import { searchVectors } from './vector.service.js';

export async function retrieveDocuments(userQuery, options = {}) {
  const { limit = 5, sourceIds = [], sourceType = null } = options;

  const queryVector = await generateEmbedding(userQuery)

  const mustConditions = [];

  if(Array.isArray(sourceIds) && sourceIds.length > 0){
    mustConditions.push({
        key: "sourceId",
        match: {
            any: sourceIds
        }
    })
  }

  if (sourceType) {
        mustConditions.push({
            key: "sourceType",
            match: {
                value: sourceType
            }
        });
    }

    const filter = mustConditions.length > 0 ? {must: mustConditions} : null;

    const results = await searchVectors(queryVector, limit, filter)

    return results.map(result => ({
        id: result.id,
        score: result.score,
        sourceId: result.payload.sourceId,
        title: result.payload.title,
        sourceType: result.payload.sourceType,
        sourceUrl: result.payload.sourceUrl,
        chunkIndex: result.payload.chunkIndex,
        pageNumber: result.payload.pageNumber ?? null,
        startTime: result.payload.startTime ?? null,
        endTime: result.payload.endTime ?? null,
        startTimestamp: result.payload.startTimestamp ?? null,
        endTimestamp: result.payload.endTimestamp ?? null,
        text: result.payload.text
    }))


}
