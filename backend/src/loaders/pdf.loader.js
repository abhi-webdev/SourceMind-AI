import {readFile} from "node:fs/promises"
import path from "node:path"
import {getDocument} from "pdfjs-dist/legacy/build/pdf.mjs"

export async function loadPDF(filePath, customTitle = null) {
    // 1. Read the PDF file
    const fileBuffer = await readFile(filePath)
    const data = new Uint8Array(fileBuffer)

    // 2. Load the pdf document 
    const loadingTask =  getDocument({
        data: data
    })

    const pdf = await loadingTask.promise
    const documents = []

    const title = customTitle || path.basename(filePath)

    try {
        // 3. Extract contnet page by page 
        for(let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++){
            const page = await pdf.getPage(pageNumber)
            const content = await page.getTextContent()

            const text = content.items.map(item => item.str || '').join(" ").trim();

            if(!text) {
                continue
            }

            // 4. Prepare document with metadata

            documents.push({
                text: text,
                metadata : {
                    title: title,
                    sourceType: "pdf",
                    sourceUrl: null,
                    fileName: title,
                    pageNumber: pageNumber,
                    totalPages: pdf.numPages
                }
            })
        }

        if(documents.length === 0){
            throw new Error(
                "No extractable text found in PDF"
            );
        }

        return documents
    } finally {
        await loadingTask.destroy()
    }

}