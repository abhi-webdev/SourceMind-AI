import { loadText } from "../loaders/text.loader.js";
import { loadPDF } from "../loaders/pdf.loader.js";
import {loadWebpage} from "../loaders/webpage.loader.js"
import { indexDocuments } from "./indexing.service.js";

export async function ingestSource({sourceType, content, title}) {
    let documents;

    switch (sourceType) {
        case "text":
            documents = loadText(content, title)
            break;
        case "pdf":
            documents = await loadPDF(content)
            break
        case "webpage":
            documents = await loadWebpage(content)
            break
        default:
            throw new Error(`Unsupported source type: ${sourceType}`);
            
    }

    if (!documents?.length) {
        throw new Error("No documents loaded");
        
    }

    console.log(
        "Documents Loaded:",
        documents.length
    );

    //  3. Send document to indexing pipeline 

    const result = await indexDocuments(documents)

    // return result

    return  result
}