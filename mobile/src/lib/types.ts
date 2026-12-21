export type SourceType = "pdf" | "youtube" | "website" | "webpage" | "text";

export interface SourceItem {
  sourceId: string;
  title: string;
  sourceType: SourceType;
  chunkCount: number;
  url?: string;
}

export interface CitationSource {
  reference: number;
  sourceId: string;
  title: string;
  pageNumber?: number;
  startTimestamp?: string;
  chunkIndex?: number;
  url?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: CitationSource[];
  createdAt?: string;
}