"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowUp, Loader2, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChatMessageItem } from "./ChatMessageItem";
import { ChatMessage, SourceItem } from "@/lib/types";

interface ChatRoomProps {
  source: SourceItem;
  messages: ChatMessage[];
  asking: boolean;
  onSendMessage: (question: string) => Promise<void>;
  onBack: () => void;
  onOpenMenu: () => void;
}

export function ChatRoom({
  source,
  messages,
  asking,
  onSendMessage,
  onBack,
  onOpenMenu,
}: ChatRoomProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  async function submitMessage() {
    const trimmed = input.trim();
    if (!trimmed || asking) return;
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    await onSendMessage(trimmed);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitMessage();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-zinc-50">
      {/* Header (fixed at top) */}
      <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-3 py-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenMenu}
            className="h-8 w-8 shrink-0 md:hidden"
            title="Open sources menu"
          >
            <Menu className="h-4 w-4" />
          </Button>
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
              <span className="truncate text-xs text-zinc-500">
                {source.chunkCount} indexed chunks
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Messages (ONLY this section scrolls) */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto max-w-3xl space-y-5 pb-4 sm:space-y-6">
          {messages.length === 0 ? (
            <div className="px-4 py-16 text-center sm:py-24">
              <p className="text-base font-medium text-zinc-700">
                Chat with &quot;{source.title}&quot;
              </p>
              <p className="mt-1 text-sm text-zinc-400">
                Ask anything about this source and get grounded answers with
                exact citations.
              </p>
            </div>
          ) : (
            messages.map((msg) => <ChatMessageItem key={msg.id} message={msg} />)
          )}

          {asking && (
            <div className="flex items-center gap-2 text-xs text-zinc-500 sm:text-sm">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span className="truncate">
                Searching &quot;{source.title}&quot; and generating answer...
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Floating Modern Chat Composer (fixed at bottom) */}
      <div className="shrink-0 bg-gradient-to-t from-zinc-50 via-zinc-50/95 to-transparent px-3 pb-3 pt-2 sm:px-6 sm:pb-4">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2 rounded-2xl border border-zinc-200 bg-white p-1.5 pl-3 shadow-sm transition-all focus-within:border-zinc-400 focus-within:shadow-md sm:p-2 sm:pl-4">
            <textarea
              ref={textareaRef}
              rows={1}
              placeholder={`Ask about ${source.title}...`}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                autoResize();
              }}
              onKeyDown={handleKeyDown}
              disabled={asking}
              className="max-h-40 flex-1 resize-none bg-transparent py-2 text-base leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:opacity-60 sm:text-sm"
            />

            <button
              type="submit"
              disabled={asking || !input.trim()}
              title="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
            >
              {asking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </button>
          </div>

          <p className="mt-2 hidden text-center text-[11px] text-zinc-400 sm:block">
            Press{" "}
            <kbd className="rounded bg-zinc-200/70 px-1 py-0.5 text-[10px] font-medium text-zinc-600">
              Enter
            </kbd>{" "}
            to send ·{" "}
            <kbd className="rounded bg-zinc-200/70 px-1 py-0.5 text-[10px] font-medium text-zinc-600">
              Shift + Enter
            </kbd>{" "}
            for new line
          </p>
        </form>
      </div>
    </div>
  );
}