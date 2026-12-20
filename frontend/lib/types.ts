export type SourceType = "pdf" | "youtube" | "text" | "webpage" | "website";

export interface SourceItem {
  sourceId: string;
  title: string;
  sourceType: SourceType;
  sourceUrl?: string | null;
  createdAt?: string | null;
  chunkCount: number;
}

export interface CitationSource {
  reference: number;
  sourceId: string;
  title: string;
  sourceType: SourceType;
  sourceUrl?: string | null;
  chunkIndex?: number;
  pageNumber?: number | null;
  startTime?: number | null;
  endTime?: number | null;
  startTimestamp?: string | null;
  endTimestamp?: string | null;
  score: number;
  text: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: CitationSource[];
}