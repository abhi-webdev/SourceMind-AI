import { CitationSource, SourceItem, SourceType } from "./types";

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