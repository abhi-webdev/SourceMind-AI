import { retrieveDocuments } from "./retrieval.service.js";
import { generateResponse, generateStreamingResponse } from "./llm.service.js";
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


export async function askRagStream(userQuery, options=[], onToken) {
    if (!userQuery.trim()) {
        throw new Error("Question cannot be empty")
    }

    // 1. reWrite the query for better Search
    const searchQuery = await rewriteQuery(userQuery)
    console.log(`Original: "${userQuery}" | Rewritten: "${searchQuery}"`);

    // 2. Retrieve relevant document using the rewritten query
    const documents = await retrieveDocuments(searchQuery, {
        limit: options.limit ?? 5,
        sourceIds: options.sourceIds ?? [],
        sourceType: options.sourceType ?? null,
    })

    if (documents.length === 0) {
        const msg = "No relevant documents found for the selected source.";
        onToken(msg)
        return { answer: msg, sources: [], rewrittenQuery: searchQuery };
    }

    // 3. Build prompt with the original userQuery + retrived context
    const prompt = buildRagPrompt(userQuery, documents)

    // 4. Streming answer token by token
    let fullAnswer = ""
    for await(const token of generateStreamingResponse(prompt)){
        fullAnswer += token
        onToken(token)
    }

    // 5. Extract cited reference numbers from the completed answer
  const references = new Set(
    Array.from(fullAnswer.matchAll(/\[Source\s+(\d+)\]/gi), (match) =>
      Number(match[1])
    )
  );

  const sources = documents.map((document, index) => ({
    ...document, 
    reference: index + 1
  })).filter((source) => references.has(source.reference))
  return { answer: fullAnswer, sources, rewrittenQuery: searchQuery };
}
