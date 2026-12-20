import { retrieveDocuments } from "./retrieval.service.js";
import { generateResponse } from "./llm.service.js";
import { buildRagPrompt } from "../prompts/rag.prompt.js";
import { rewriteQuery } from "./queryRewrite.service.js";

export async function askRag(userQuery, options = {}) {
    if (!userQuery.trim()) {
        throw new Error("Question cannot be empty");
    }

    // 1. Rewrite query for better vector search
    const searchQuery = await rewriteQuery(userQuery);
    console.log(`Original: "${userQuery}" | Rewritten: "${searchQuery}"`);

    // 2. Retrieve relevant documents using the rewritten query
    const documents = await retrieveDocuments(searchQuery, {
        limit: options.limit ?? 5,
        sourceIds: options.sourceIds ?? [],
        sourceType: options.sourceType ?? null,
    });

    if (documents.length === 0) {
        return {
            answer: "No relevant documents found for the selected source.",
            sources: [],
        };
    }

    // 3. Build prompt with the ORIGINAL userQuery + retrieved context
    const prompt = buildRagPrompt(userQuery, documents);

    // 4. Generate Answer
    const answer = await generateResponse(prompt);

    // 5. Extract Cited reference numbers
    const references = new Set(
        Array.from(answer.matchAll(/\[Source\s+(\d+)\]/gi), (match) =>
            Number(match[1])
        )
    );

    // 6. Prepare cited sources
    const sources = documents
        .map((document, index) => ({
            ...document,
            reference: index + 1,
        }))
        .filter((source) => references.has(source.reference));

    // 7. Return final response
    return {
        answer,
        sources,
        rewrittenQuery: searchQuery, 
    };
}