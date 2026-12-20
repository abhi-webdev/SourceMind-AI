export function chunkText(
    text, 
    chunkSize = 200,
    overlap = 40
) {
    if (chunkSize<=0 || overlap<=0 || overlap >= chunkSize) {
        throw new Error(`Invalid chunk configuration`)
    }

    const words = text.trim().split(/\s+/).filter(Boolean)

    const chunks = []

    let start = 0;

    while (start < words.length) {
        const end = Math.min(
            start + chunkSize,
            words.length
        )

        const chunk = words.slice(start, end).join(" ");
        chunks.push(chunk)

        if (end === words.length) {
            break
        }

        start = end - overlap

    }

    return chunks
}