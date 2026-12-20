import { retrieveDocuments } from "./retrieval.service.js";
import { generateResponse } from "./llm.service.js";
import { buildRagPrompt } from "../prompts/rag.prompt.js";

export async function askRag(userQuery, options={}) {
    if (!userQuery.trim()) {
         throw new Error("Question cannot be empty");
    }

    // 1. Reterive relavant document 
    const documents = await retrieveDocuments(userQuery, 
        {
        limit: options.limit ?? 5,
        sourceIds: options.sourceIds ?? [],
        sourceType: options.sourceType ?? null
        }
    )

    if(documents.length === 0) {
        return {
            answer: "No relevant documents found for the selected source.",
            sources: []
        }
    }

    // 2. Build prompt with context 
    const prompt = buildRagPrompt(userQuery, documents)

    //  3. Generate Answer
    const answer = await generateResponse(prompt)

    // 4. Extract Cited reference Number
    const references = new Set(Array.from(answer.matchAll(/\[Source\s+(\d+)\]/gi), match => Number(match[1])))

    // 5. Prepare cited source
    const sources = documents.map((document, index) => ({
        ...document,
        reference : index + 1
    })).filter(source => references.has(source.reference))


    // 6. Return final response

    return {
        answer: answer,
        sources: sources
    };


}