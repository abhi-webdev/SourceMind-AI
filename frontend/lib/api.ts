import { ChatMessage, CitationSource, SourceItem, SourceType } from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function fetchSources(): Promise<SourceItem[]> {
  const res = await fetch(`${API_URL}/sources`);
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to load sources");
  }
  return data.sources;
}

export async function ingestSource(payload: {
  sourceType: SourceType;
  content: string;
  title?: string;
}) {
  const res = await fetch(`${API_URL}/sources/ingest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to ingest source");
  }
  return data.data;
}

export async function uploadPdf(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/sources/upload-pdf`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to upload PDF");
  }
  return data.data;
}

export async function deleteSourceById(sourceId: string) {
  const res = await fetch(`${API_URL}/sources/${sourceId}`, {
    method: "DELETE",
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to delete source");
  }
  return data;
}

export async function askQuestion(payload: {
  question: string;
  sourceIds?: string[];
}): Promise<{ answer: string; sources: CitationSource[] }> {
  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to get answer");
  }
  return {
    answer: data.answer,
    sources: data.sources || [],
  };
}

export async function askQuestionStream(
  payload: { question: string; sourceIds?: string[] },
  handlers: {
    onToken: (token: string) => void;
    onDone: (data: { sources: CitationSource[]; rewrittenQuery?: string }) => void;
    onError?: (error: string) => void;
  }
) {
  const res = await fetch(`${API_URL}/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok || !res.body) {
    throw new Error("Failed to start streaming response");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const rawEvent of events) {
      let eventType = "message";
      let dataLine = "";

      for (const line of rawEvent.split("\n")) {
        if (line.startsWith("event:")) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataLine = line.slice(5).trim();
        }
      }

      if (!dataLine) continue;
      const parsed = JSON.parse(dataLine);

      if (eventType === "token") {
        handlers.onToken(parsed.token);
      } else if (eventType === "done") {
        handlers.onDone(parsed);
      } else if (eventType === "error") {
        handlers.onError?.(parsed.error);
      }
    }
  }
}

export async function fetchChatHistory(sourceId: string): Promise<ChatMessage[]> {
  const res = await fetch(`${API_URL}/chat/history/${encodeURIComponent(sourceId)}`);
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to load chat history");
  }
  return data.messages;
}

export async function clearChatHistory(sourceId: string): Promise<void> {
  const res = await fetch(`${API_URL}/chat/history/${encodeURIComponent(sourceId)}`, {
    method: "DELETE",
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to clear chat history");
  }
}