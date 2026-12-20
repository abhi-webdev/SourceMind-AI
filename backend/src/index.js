import readline from "node:readline/promises"
import { initilizeCollection } from "./services/vector.service.js"
import { indexDocument } from "./services/indexing.service.js"
import {askRag} from "./services/rag.service.js"

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

async function  main() {
    await initilizeCollection()
     console.log("\n===== SourceMind AI =====");
     while(true) {
        console.log("\n1. Add text source");
        console.log("2. Ask question");
        console.log("3. Exit");

        const choice = await rl.question("\nSelect an option: ")

        try {
            if (choice === '1') {
                const title = await rl.question(
                    "Enter document title: "
                );

                const text = await rl.question(
                    "Enter document content: "
                );

                const result = await indexDocument({
                    title: title,
                    text: text,
                    sourceType: "text"
                })

                console.log("\nDocument indexed:", result);


            } else if(choice === '2') {
                const question = await rl.question(
                    "Ask your question: "
                );

                const result = await askRag(question)

                 console.log("\nAI:", result.answer);

                console.log("\nRetrieved Sources:");

                result.sources.forEach(source => {

                    console.log(
                        `[Source ${source.reference}]`,
                        source.title,
                        "| Score:",
                        source.score.toFixed(4)
                    );

                });

            } else if (choice === '3') {
                break;
            }
        } catch (error) {
            console.log("Error", error.messages);
            
        }
     }
}


try {
    await main()
} catch (error) {
    console.error("Application Error:", error.message);
} finally {
    rl.close()
}