"use client";

import { Bot, User, ExternalLink } from "lucide-react";
import { ChatMessage, CitationSource } from "@/lib/types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessageItemProps {
  message: ChatMessage;
}

function buildCitationUrl(source: CitationSource): string | null {
  if (!source.sourceUrl) return null;
  if (source.sourceType === "youtube" && source.startTime != null) {
    const seconds = Math.floor(source.startTime);
    const sep = source.sourceUrl.includes("?") ? "&" : "?";
    return `${source.sourceUrl}${sep}t=${seconds}s`;
  }
  return source.sourceUrl;
}

export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex items-start justify-end gap-2 sm:gap-3">
        <div className="max-w-[85%] break-words rounded-2xl rounded-tr-sm bg-zinc-900 px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm sm:max-w-[75%] sm:px-4 sm:py-3">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 sm:h-8 sm:w-8">
          <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 sm:gap-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white sm:h-8 sm:w-8">
        <Bot className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </div>

      <div className="min-w-0 max-w-[88%] space-y-2 sm:max-w-[82%] sm:space-y-2.5">
        {/* AI Output Box */}
        <div className="overflow-hidden break-words rounded-2xl rounded-tl-sm border border-zinc-200 bg-white px-3.5 py-3 text-sm leading-relaxed text-zinc-800 shadow-sm sm:px-4 sm:py-3.5">
          <div className="space-y-2 [&>p]:leading-relaxed [&_code]:break-all [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:font-medium [&_code]:text-zinc-900 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-100 [&_pre]:p-3 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>

        {/* Compact Source Citation Chips */}
        {message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {message.sources.map((src) => {
              const url = buildCitationUrl(src);
              const meta = src.startTimestamp
                ? src.startTimestamp
                : src.pageNumber
                ? `p.${src.pageNumber}`
                : `#${src.chunkIndex ?? 0}`;

              const chip = (
                <div className="inline-flex max-w-[210px] items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] text-zinc-700 shadow-xs transition-colors hover:border-zinc-400 hover:bg-zinc-50 sm:max-w-[240px]">
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[9px] font-semibold text-white">
                    {src.reference}
                  </span>
                  <span className="truncate font-medium">{src.title}</span>
                  <span className="shrink-0 text-zinc-400">{meta}</span>
                  {url && (
                    <ExternalLink className="h-3 w-3 shrink-0 text-zinc-400" />
                  )}
                </div>
              );

              return url ? (
                <a
                  key={`${src.sourceId}-${src.reference}`}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  title={`${src.title} (${meta})`}
                >
                  {chip}
                </a>
              ) : (
                <div
                  key={`${src.sourceId}-${src.reference}`}
                  title={`${src.title} (${meta})`}
                >
                  {chip}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}