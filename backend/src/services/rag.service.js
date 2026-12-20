import { retrieveDocuments } from "./retrieval.service.js";
import { generateResponse } from "./llm.service.js";
import { buildRagPrompt } from "../prompts/rag.prompt.js";

export async function askRag(userQuery) {
    if (!userQuery.trim()) {
         throw new Error("Question cannot be empty");
    }

    // 1. Reterive relavant document 
    const documents = await retrieveDocuments(userQuery, 5)

    if(documents.length === 0) {
        return {
            answer: "No relevant documents found.",
            sources: []
        }
    }

    // 2. Build prompt with context 
    const prompt = buildRagPrompt(userQuery, documents)

    //  3. Generate Answer
    const answer = await generateResponse(prompt)

    // 4. return answer and Reterive source
    return {
        answer: answer,
        sources: documents.map((document, index) => ({
            reference: index + 1,
            sourceId: document.sourceId,
            title: document.title,
            sourceType: document.sourceType,
            sourceUrl: document.sourceUrl,
            chunkIndex: document.chunkIndex,
            score: document.score,
            text: document.text
        }))
    }  
}