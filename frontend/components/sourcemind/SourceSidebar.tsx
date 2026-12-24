"use client";

import {
  Plus,
  Trash2,
  FileText,
  Globe,
  Video,
  Type,
  Layers,
  Loader2,
  Home,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SourceItem, SourceType } from "@/lib/types";

interface SourceSidebarProps {
  sources: SourceItem[];
  activeSourceId: string | null;
  loading: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectSource: (source: SourceItem) => void;
  onGoHome: () => void;
  onOpenAddModal: (defaultType?: SourceType) => void;
  onDeleteSource: (sourceId: string) => void;
}

function getSourceIcon(type: SourceType) {
  switch (type) {
    case "pdf":
      return <FileText className="h-4 w-4 shrink-0 text-red-500" />;
    case "youtube":
      return <Video className="h-4 w-4 shrink-0 text-rose-600" />;
    case "webpage":
    case "website":
      return <Globe className="h-4 w-4 shrink-0 text-blue-500" />;
    default:
      return <Type className="h-4 w-4 shrink-0 text-zinc-600" />;
  }
}

export function SourceSidebar({
  sources,
  activeSourceId,
  loading,
  mobileOpen,
  onCloseMobile,
  onSelectSource,
  onGoHome,
  onOpenAddModal,
  onDeleteSource,
}: SourceSidebarProps) {
  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Drawer (slide-over on mobile, static on md+) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-72 max-w-[85vw] shrink-0 flex-col border-r border-zinc-200 bg-white shadow-xl transition-transform duration-200 ease-out md:static md:translate-x-0 md:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={onGoHome}
            className="flex flex-1 items-center gap-2.5 rounded-lg text-left transition-colors hover:opacity-80"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900">
                SourceMind AI
              </p>
              <p className="text-[11px] text-zinc-500">Knowledge Workspace</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 md:hidden"
            aria-label="Close sources menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Primary Action */}
        <div className="px-4 pb-3">
          <Button
            onClick={() => onOpenAddModal("pdf")}
            className="w-full justify-center gap-2 bg-zinc-900 text-white hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            Add Source
          </Button>
        </div>

        <Separator />

        {/* Section Label */}
        <div className="flex items-center justify-between px-4 py-2.5">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            All Uploaded Sources ({sources.length})
          </span>
          {activeSourceId && (
            <button
              onClick={onGoHome}
              title="Back to Home"
              className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
            >
              <Home className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Sources List */}
        <ScrollArea className="min-h-0 flex-1 px-3 pb-4">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : sources.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-zinc-400">
              No sources uploaded yet. Add a PDF, YouTube link, text, or website
              to start.
            </p>
          ) : (
            <div className="space-y-1.5">
              {sources.map((src) => {
                const isActive = activeSourceId === src.sourceId;
                return (
                  <div
                    key={src.sourceId}
                    onClick={() => onSelectSource(src)}
                    className={`group flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-all ${
                      isActive
                        ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50"
                    }`}
                  >
                    {getSourceIcon(src.sourceType)}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {src.title}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <Badge
                          variant="secondary"
                          className={`px-1.5 py-0 text-[10px] ${
                            isActive
                              ? "bg-zinc-700 text-zinc-100"
                              : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {src.sourceType}
                        </Badge>
                        <span
                          className={`text-[11px] ${
                            isActive ? "text-zinc-300" : "text-zinc-500"
                          }`}
                        >
                          {src.chunkCount} chunks
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSource(src.sourceId);
                      }}
                      className={`rounded-md p-1.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 ${
                        isActive
                          ? "text-zinc-300 hover:bg-zinc-800 hover:text-red-400"
                          : "text-zinc-400 hover:bg-red-50 hover:text-red-600"
                      }`}
                      title="Delete source"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </aside>
    </>
  );
}