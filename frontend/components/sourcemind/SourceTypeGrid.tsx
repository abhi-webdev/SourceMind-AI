"use client";

import {
  FileText,
  Video,
  Type,
  Globe,
  LayoutTemplate,
  ArrowRight,
} from "lucide-react";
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
    description:
      "Upload books, notes, or research papers with page citations.",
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
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-start px-4 py-6 sm:justify-center sm:px-8 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          Add a Knowledge Source
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500 sm:mt-2">
          Choose a source type to index, or open the sources menu to enter a
          chat room.
        </p>
      </div>

      {/* Responsive Grid: 1 col on mobile, 2 cols on sm+ */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        {PRIMARY_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.type}
              onClick={() => onSelectType(card.type)}
              className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-zinc-900 hover:shadow-md sm:p-6"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border sm:h-11 sm:w-11 ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-300 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900" />
              </div>

              <div className="mt-4 sm:mt-5">
                <h2 className="text-base font-semibold text-zinc-900 sm:text-lg">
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
        className="group mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-zinc-900 hover:shadow-md sm:mt-4 sm:p-6"
      >
        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600 sm:h-11 sm:w-11">
            <LayoutTemplate className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-zinc-900 sm:text-lg">
              Webpage
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Extract and index content from a single article or documentation
              URL.
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900" />
      </button>
    </div>
  );
}