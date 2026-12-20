import * as cheerio from 'cheerio';

export async function loadWebsite(startUrl, maxPages = 10) {
  // validate string URL
  const baseURL = new URL(startUrl);

  if (!['http:', 'https:'].includes(baseURL.protocol)) {
    throw new Error('Only HTTP and HTTPS websites are supported');
  }

  const documents = [];
  const visited = new Set();

  const queue = [baseURL.href];

  // 2. Crawl website pages

  while (queue.length > 0 && documents.length < maxPages) {
    const currentUrl = queue.shift();

    if (visited.has(currentUrl)) {
      continue;
    }

    visited.add(currentUrl);

    try {
      // 3. fetch current website
      const response = await fetch(currentUrl, {
        headers: {
          'User-Agent': 'SourceMindAI/1.0',
        },
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        console.log('Skipping page:', currentUrl);
        continue;
      }

      // prevant following website redirect to outside the original website
      const finalUrl = new URL(response.url);
      if (finalUrl.origin !== baseURL.origin) {
        continue;
      }

      const contentType = response.headers.get('content-type');

      if (!contentType?.includes('text/html')) {
        continue;
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // 4. find internal links before removing the navigation
      $('a[href]').each((_, element) => {
        const href = $(element).attr('href');

        if (!href) {
          return;
        }

        try {
          const linkUrl = new URL(href, currentUrl);
          if (
            linkUrl.origin !== baseUrl.origin ||
            !['http:', 'https:'].includes(linkUrl.protocol)
          ) {
            return;
          }

          linkUrl.hash = '';

          // 5. Skip common non web page found
          if (
            /\.(pdf|jpg|jpeg|png|gif|svg|zip|mp4|mp3|css|js)$/i.test(
              linkUrl.pathname,
            )
          ) {
            return;
          }

          if (!visited.has(linkUrl.href) && !queue.includes(linkUrl.href)) {
            queue.push(linkUrl.href);
          }
        } catch (error) {}

      });
        // 6. Extract page title
        const title =
          $('title').first().text().trim() ||
          $('h1').first().text().trim() ||
          finalUrl.hostname;

        // 6. Remove unwanted HTML elements
        $(
          'script, style, nav, footer, header, iframe, noscript, svg, aside, form',
        ).remove();

        // 7. Extract main content
        let content = $('main').first();

        if (!content.length) {
          content = $('article').first();
        }

        if (!content.length) {
          content = $('body');
        }

        const text = content.text().replace(/\s+/g, ' ').trim();

        if (!text) {
            continue
        }

        // 8. Save extracted document 
        documents.push({
            text: text,
            metadata: {
                title: title,
                    sourceType: "website",
                    sourceUrl: finalUrl.href,
                    domain: finalUrl.hostname
            }
        })

         console.log(`Crawled ${documents.length}/${maxPages}: ${finalUrl.href}`);



    } catch (error) {
        console.log(
                "Failed to crawl:",
                currentUrl,
                error.message
            );

    }
  }

   if (documents.length === 0) {
        throw new Error("No website pages could be extracted");
    }

    return documents;
}
