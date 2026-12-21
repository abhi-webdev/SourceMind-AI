import { fetch as expoFetch } from "expo/fetch";
import { ChatMessage, CitationSource, SourceItem } from "./types";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.4:5000/api";

export async function fetchSources(): Promise<SourceItem[]> {
  const res = await fetch(`${API_URL}/sources`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch sources");
  return data.sources || data;
}

export async function fetchChatHistory(sourceId: string): Promise<ChatMessage[]> {
  const res = await fetch(`${API_URL}/chat/history/${encodeURIComponent(sourceId)}`);
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to load history");
  return data.messages;
}

export async function clearChatHistory(sourceId: string): Promise<void> {
  const res = await fetch(`${API_URL}/chat/history/${encodeURIComponent(sourceId)}`, {
    method: "DELETE",
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Failed to clear history");
}

export async function deleteSourceById(sourceId: string): Promise<void> {
  const res = await fetch(`${API_URL}/sources/${encodeURIComponent(sourceId)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete source");
}

export async function askQuestionStream(
  payload: { question: string; sourceIds?: string[] },
  handlers: {
    onToken: (token: string) => void;
    onDone: (data: { sources: CitationSource[]; rewrittenQuery?: string }) => void;
    onError?: (error: string) => void;
  }
) {
  const res = await expoFetch(`${API_URL}/chat/stream`, {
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
        if (line.startsWith("event:")) eventType = line.slice(6).trim();
        else if (line.startsWith("data:")) dataLine = line.slice(5).trim();
      }

      if (!dataLine) continue;
      const parsed = JSON.parse(dataLine);

      if (eventType === "token") handlers.onToken(parsed.token);
      else if (eventType === "done") handlers.onDone(parsed);
      else if (eventType === "error") handlers.onError?.(parsed.error);
    }
  }
}
export async function ingestPdfFile(file: {
  uri: string;
  name: string;
  mimeType?: string;
}) {
  const formData = new FormData();
  formData.append("file", {
    uri: file.uri,
    name: file.name,
    type: file.mimeType || "application/pdf",
  } as unknown as Blob);

  const res = await fetch(`${API_URL}/sources/upload-pdf`, {
    method: "POST",
    body: formData,
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.error || "Failed to upload PDF");
  return data;
}

export async function ingestUrlSource(payload: {
  type: "youtube" | "website" | "webpage";
  url: string;
  title?: string;
}) {
  const res = await fetch(`${API_URL}/sources/ingest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sourceType: payload.type,
      content: payload.url,
      title: payload.title,
    }),
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.error || `Failed to ingest ${payload.type}`);
  return data;
}

export async function ingestTextSource(payload: {
  title: string;
  text: string;
}) {
  const res = await fetch(`${API_URL}/sources/ingest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sourceType: "text",
      content: payload.text,
      title: payload.title,
    }),
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.error || "Failed to ingest text");
  return data;
}



async function parseJsonSafe(res: Response) {
  const raw = await res.text();
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Server returned HTTP ${res.status}: ${raw.slice(0, 120)}`);
  }
}
