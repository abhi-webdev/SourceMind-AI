import * as cheerio from "cheerio"

export async function loadWebpage(url) {
    // 1. Validate URL 
    const parsedUrl = new URL(url)

    if(!['http:', 'https:'].includes(parsedUrl.protocol)){
        throw new Error("Invalid URL protocol");
    }

    // 2. fetch webpage

    const response = await fetch(parsedUrl, {
        headers: {
            "User-Agent": 'SourceMindAI/1.0'
        },
        signal: AbortSignal.timeout(15000)
    })

    if (!response.ok) {
        throw new Error(
            `Failed to fetch webpage: ${response.status}`
        );
    }

    const contentType = response.headers.get("content-type")

    if (!contentType?.includes("text/html")) {
        throw new Error("URL does not contain an HTML webpage");
    }

    // 3. Read HTML content 
    const html = await response.text()

    // 4. parse html
    const $ = cheerio.load(html)

    const title = $('title').first().text().trim() || $('h1').first().text().trim() || parsedUrl.hostname;

    // 5. remove unnecessay element

    $("script, style, nav, footer, header, " +
        "iframe, noscript, svg, aside, form").remove()

    // 6. Extract meaningFul contnet

    let content = $("main").first()

    if (!content.length) {
        content = $("article").first()
    }
    if (!content.length) {
        content = $("body")
    }

    content.find("br").replaceWith("\n")
    content.find("p, h1, h2, h3, h4, li, section, div").append("\n")

    const text = content.text().replace(/\s+/g, " ").trim()

    if(!text) {
        throw new Error("No webpage content found")
    }


    // 7. Return document
    return [{
        text: text,

        metadata: {
            title: title,
            sourceType: "webpage",
            sourceUrl: response.url || url,
            domain: parsedUrl.hostname
        }
    }]

}