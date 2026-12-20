import openai from "../../config/openai.js";

export async function generateResponse(userInput) {
    const response = await openai.responses.create({
        model: process.env.LLM_MODEL,
        input: userInput,
        max_output_tokens: 300
    })

    // console.log("Token Uses", response.usage);
    
    return response.output_text
}

export async function* generateStreamingResponse(prompt) {
    const stream = await openai.chat.completions.create({
        model: process.env.LLM_MODEL,
        stream: true,
        messages: [{role: "user", content: prompt}]
    })

    for await(const chunk of stream){
        const delta = chunk.choices[0]?.delta?.content
        if (delta) {
            yield delta;
        }
    }
}