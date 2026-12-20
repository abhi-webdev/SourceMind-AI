import readline from 'node:readline/promises';
import { initializeCollection } from './services/vector.service.js';
import { ingestSource } from './services/ingestion.service.js';
import { askRag } from './services/rag.service.js';

function formatTime(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds)) {
    return null;
  }
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return [hrs, mins, secs]
    .map(unit => String(unit).padStart(2, '0'))
    .join(':');
}

const rl = readline.createInterface({
  input: process.stdin,

  output: process.stdout,
});

async function main() {
  await initializeCollection();

  console.log('\n===== SourceMind AI =====');

  while (true) {
    console.log('\n1. Add text source');
    console.log('2. Add PDF document');
    console.log('3. Add webpage URL');
    console.log('4. Add complete website');
    console.log('5. Add YouTube video');
    console.log('6. Ask question');
    console.log('7. Exit');

    const choice = await rl.question('\nSelect an option: ');

    try {
      switch (choice) {
        case '1': {
          const title = await rl.question('Enter document title: ');

          const text = await rl.question('Enter document content: ');

          const result = await ingestSource({
            sourceType: 'text',

            content: text,

            title: title,
          });

          console.log('\nIndexing Result:', result);

          break;
        }

        case '2': {
          const filePath = await rl.question('Enter PDF file path: ');

          const result = await ingestSource({
            sourceType: 'pdf',

            content: filePath.trim(),
          });

          console.log('\nIndexing Result:', result);

          break;
        }

        case '3': {
          const url = await rl.question('Enter webpage URL: ');

          const result = await ingestSource({
            sourceType: 'webpage',

            content: url.trim(),
          });

          console.log('\nIndexing Result:', result);

          break;
        }

        case '4': {
          const url = await rl.question('Enter website URL: ');
          const result = await ingestSource({
            sourceType: 'website',
            content: url.trim(),
          });

          console.log('\nWebsite Indexing Result:', result);
          break;
        }

        case '5': {
          const url = await rl.question('Enter YouTube video URL: ');

          const result = await ingestSource({
            sourceType: 'youtube',
            content: url.trim(),
          });

          console.log('\nYouTube Indexing Result:', result);

          break;
        }

        case '6': {
          const question = await rl.question('Ask your question: ');
          const result = await askRag(question);
          console.log('\nAI:', result.answer);
          console.log('\nCited Sources:');
          for (const source of result.sources) {
            console.log(`\n[Source ${source.reference}]`);
            console.log('Title:', source.title);
            console.log('Type:', source.sourceType);
            if (source.pageNumber) {
              console.log('Page:', source.pageNumber);
            }
            if (source.timeStamp) {
              console.log('Timestamp:', source.timestamp);
            } else if(source.startTime != null && source.endTime != null){
              console.log(
                'Timestamp:',
                `${formatTime(source.startTime)} - ${formatTime(source.endTime)}`
              );
            }
            if (source.sourceUrl) {
              console.log('URL:', source.sourceUrl);
            }
            console.log('Score:', source.score.toFixed(4));
          }

          break;
        }

        case '7':
          console.log('Exiting SourceMind AI...');

          return;

        default:
          console.log('Invalid option.');
      }
    } catch (error) {
      console.error('Error:', error?.message || error);
    }
  }
}

try {
  await main();
} catch (error) {
  console.error('Application Error:', error?.message || error);
} finally {
  rl.close();
}
