'use client';

import { Bot, User, ExternalLink } from 'lucide-react';
import { ChatMessage, CitationSource } from '@/lib/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageItemProps {
  message: ChatMessage;
}

function buildCitationUrl(source: CitationSource): string | null {
  if (!source.sourceUrl) return null;
  if (source.sourceType === 'youtube' && source.startTime != null) {
    const seconds = Math.floor(source.startTime);
    const sep = source.sourceUrl.includes('?') ? '&' : '?';
    return `${source.sourceUrl}${sep}t=${seconds}s`;
  }
  return source.sourceUrl;
}

export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex items-start justify-end gap-3">
        <div className="max-w-[75%] rounded-2xl rounded-tr-sm bg-zinc-900 px-4 py-3 text-sm leading-relaxed text-white shadow-sm">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700">
          <User className="h-4 w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white">
        <Bot className="h-4 w-4" />
      </div>

      <div className="min-w-0 max-w-[82%] space-y-2.5">
        {/* AI Output Box */}
        <div className="rounded-2xl rounded-tl-sm border border-zinc-200 bg-white px-4 py-3.5 text-sm leading-relaxed text-zinc-800 shadow-sm">
          <div className="space-y-2 [&>p]:leading-relaxed [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:font-medium [&_code]:text-zinc-900 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>

        {/* Source Citation Cards */}
        {message.sources && message.sources.length > 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {message.sources.map((src) => {
              const url = buildCitationUrl(src);
              const meta = src.startTimestamp
                ? `Timestamp: ${src.startTimestamp}`
                : src.pageNumber
                  ? `Page ${src.pageNumber}`
                  : `Chunk ${src.chunkIndex ?? 0}`;

              const CardContent = (
                <div className="flex h-full flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-left transition-colors hover:border-zinc-400 hover:bg-white">
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-[10px] font-semibold text-white">
                      {src.reference}
                    </span>
                    {url && (
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs font-medium text-zinc-800">
                    {src.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">{meta}</p>
                </div>
              );

              return url ? (
                <a
                  key={`${src.sourceId}-${src.reference}`}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {CardContent}
                </a>
              ) : (
                <div key={`${src.sourceId}-${src.reference}`}>
                  {CardContent}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
