import openai from "../../config/openai.js";

export async function generateResponse(userInput) {
    const response = await openai.responses.create({
        model: "gpt-6-luna",
        input: userInput,
        max_output_tokens: 300
    })

    // console.log("Token Uses", response.usage);
    
    return response.output_text
}

