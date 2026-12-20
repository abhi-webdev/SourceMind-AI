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

