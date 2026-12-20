import { fetchTranscript } from 'youtube-transcript-plus';

// Convert seconds into HH:MM:SS
function formatTimestamp(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

// Extract YouTube video ID
function extractVideoId(url) {
  let parsedUrl;

  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error('Invalid YouTube URL');
  }

  const hostname = parsedUrl.hostname.replace(/^www\./, '');

  let videoId;

  if (hostname === 'youtu.be') {
    videoId = parsedUrl.pathname.split('/')[1];
  } else if (
    ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(hostname)
  ) {
    if (parsedUrl.pathname === '/watch') {
      videoId = parsedUrl.searchParams.get('v');
    } else {
      videoId = parsedUrl.pathname.split('/').filter(Boolean)[1];
    }
  } else {
    throw new Error('Please provide a valid YouTube URL');
  }

  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    throw new Error('Invalid YouTube video ID');
  }

  return videoId;
}

// Group transcript segments while preserving timestamps
function groupTranscriptSegments(segments, maxWords = 150) {
  const documents = [];

  let currentSegments = [];
  let currentWordCount = 0;

  function saveGroup() {
    if (!currentSegments.length) return;

    const firstSegment = currentSegments[0];
    const lastSegment = currentSegments[currentSegments.length - 1];

    documents.push({
      text: currentSegments.map((segment) => segment.text.trim()).join(' '),

      startTime: firstSegment.offset,
      endTime: lastSegment.offset + lastSegment.duration,
    });

    currentSegments = [];
    currentWordCount = 0;
  }

  for (const segment of segments) {
    const wordCount = segment.text.trim().split(/\s+/).length;

    if (currentWordCount > 0 && currentWordCount + wordCount > maxWords) {
      saveGroup();
    }

    currentSegments.push(segment);
    currentWordCount += wordCount;
  }

  saveGroup();

  return documents;
}

// Main YouTube loader
export async function loadYouTube(url) {
  // 1. Extract video ID
  const videoId = extractVideoId(url);

  // 2. Fetch transcript and video details
  const result = await fetchTranscript(videoId, {
    videoDetails: true,
  });

  const { segments, videoDetails } = result;

  if (!segments?.length) {
    throw new Error('No transcript available for this video');
  }

  // 3. Group transcript segments
  const transcriptGroups = groupTranscriptSegments(segments);

  // 4. Convert into standard documents
  const documents = transcriptGroups.map((group) => ({
    text: group.text,

    metadata: {
      title: videoDetails?.title || 'YouTube Video',
      sourceType: 'youtube',
      sourceUrl: url,
      videoId: videoId,
      author: videoDetails?.author || null,

      startTime: group.startTime,
      endTime: group.endTime,

      startTimestamp: formatTimestamp(group.startTime),
      endTimestamp: formatTimestamp(group.endTime),
    },
  }));

  if (!documents.length) {
    throw new Error('Unable to prepare transcript documents');
  }

  console.log('YouTube Title:', videoDetails?.title);
  console.log('Transcript Groups:', documents.length);

  return documents;
}
