export function loadText(text, title = "Text Document") {
    if(typeof text !== 'string' || !text.trim()) {
        throw new Error("Text content is empty");
    }

    return [{
        text: text.trim(),

        metadata : {
            title: title,
            sourceType: "text",
            sourceUrl : null
        }
    }]
}


