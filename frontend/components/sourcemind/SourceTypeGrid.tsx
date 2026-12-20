"use client";

import { FileText, Video, Type, Globe, LayoutTemplate, ArrowRight } from "lucide-react";
import { SourceType } from "@/lib/types";

interface SourceTypeGridProps {
  onSelectType: (type: SourceType) => void;
}

const PRIMARY_CARDS: {
  type: SourceType;
  title: string;
  description: string;
  icon: typeof FileText;
  accent: string;
}[] = [
  {
    type: "pdf",
    title: "Add PDF",
    description: "Upload books, notes, or research papers with page citations.",
    icon: FileText,
    accent: "bg-red-50 text-red-600 border-red-100",
  },
  {
    type: "youtube",
    title: "YT Link",
    description: "Index video transcripts with clickable timestamp links.",
    icon: Video,
    accent: "bg-rose-50 text-rose-600 border-rose-100",
  },
  {
    type: "text",
    title: "Text",
    description: "Paste raw notes, documentation, or study material directly.",
    icon: Type,
    accent: "bg-zinc-100 text-zinc-700 border-zinc-200",
  },
  {
    type: "website",
    title: "Web Link",
    description: "Crawl multiple connected pages across an entire website.",
    icon: Globe,
    accent: "bg-blue-50 text-blue-600 border-blue-100",
  },
];

export function SourceTypeGrid({ onSelectType }: SourceTypeGridProps) {
  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col justify-center px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Add a Knowledge Source
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Choose a source type to index, or select an uploaded source from the sidebar to enter its chat room.
        </p>
      </div>

      {/* 2x2 Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PRIMARY_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.type}
              onClick={() => onSelectType(card.type)}
              className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-zinc-900 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-300 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900" />
              </div>

              <div className="mt-5">
                <h2 className="text-lg font-semibold text-zinc-900">
                  {card.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  {card.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Full-width Webpage Card */}
      <button
        onClick={() => onSelectType("webpage")}
        className="group mt-4 flex w-full items-center justify-between rounded-2xl border border-zinc-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-zinc-900 hover:shadow-md"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
            <LayoutTemplate className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">Webpage</h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Extract and index content from a single article or documentation URL.
            </p>
          </div>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900" />
      </button>
    </div>
  );
}