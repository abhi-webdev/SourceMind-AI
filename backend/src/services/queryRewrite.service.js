import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function rewriteQuery(userQuestion) {
  const response = await openai.chat.completions.create({
    model: process.env.LLM_MODEL,
    messages: [
      {
        role: "system",
        content: `You are a search query optimizer for a RAG vector database.
Rewrite the user's question into a clear, concise search query with key technical terms so it retrieves the best matching document chunks.
- Expand abbreviations if helpful.
- Keep it under 25 words.
- Return ONLY the rewritten query text, nothing else.`,
      },
      {
        role: "user",
        content: userQuestion,
      },
    ],
  });

  const rewritten = response.choices[0]?.message?.content?.trim();
  return rewritten || userQuestion;
}