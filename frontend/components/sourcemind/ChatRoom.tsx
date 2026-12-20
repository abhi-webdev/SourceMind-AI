"use client";

import { useState } from "react";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessageItem } from "./ChatMessageItem";
import { ChatMessage, SourceItem } from "@/lib/types";

interface ChatRoomProps {
  source: SourceItem;
  messages: ChatMessage[];
  asking: boolean;
  onSendMessage: (question: string) => Promise<void>;
  onBack: () => void;
}

export function ChatRoom({
  source,
  messages,
  asking,
  onSendMessage,
  onBack,
}: ChatRoomProps) {
  const [input, setInput] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || asking) return;
    setInput("");
    await onSendMessage(trimmed);
  }

  return (
    <div className="flex h-screen flex-1 flex-col bg-zinc-50">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="h-8 w-8 shrink-0"
            title="Back to Source Hub"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-zinc-900">
              {source.title}
            </h2>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-[10px]">
                {source.sourceType}
              </Badge>
              <span className="text-xs text-zinc-500">
                {source.chunkCount} indexed chunks
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <ScrollArea className="flex-1 px-6 py-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-base font-medium text-zinc-700">
                Chat with &quot;{source.title}&quot;
              </p>
              <p className="mt-1 text-sm text-zinc-400">
                Ask anything about this source and get grounded answers with exact citations.
              </p>
            </div>
          ) : (
            messages.map((msg) => <ChatMessageItem key={msg.id} message={msg} />)
          )}

          {asking && (
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Searching &quot;{source.title}&quot; and generating answer...
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Bottom Input */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-zinc-200 bg-white px-6 py-4"
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2">
          <Input
            placeholder={`Ask a question about ${source.title}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={asking}
            className="h-11 rounded-xl bg-zinc-50"
          />
          <Button
            type="submit"
            disabled={asking || !input.trim()}
            className="h-11 rounded-xl bg-zinc-900 px-5 text-white hover:bg-zinc-800"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}