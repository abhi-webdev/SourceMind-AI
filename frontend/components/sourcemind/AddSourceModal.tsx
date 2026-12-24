"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ingestSource, uploadPdf } from "@/lib/api";
import { SourceType } from "@/lib/types";

interface AddSourceModalProps {
  open: boolean;
  defaultType: SourceType;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => Promise<void>;
}

interface IngestResult {
  duplicate?: boolean;
  message?: string;
}

const SOURCE_TABS: { type: SourceType; label: string }[] = [
  { type: "pdf", label: "PDF" },
  { type: "youtube", label: "YT Link" },
  { type: "text", label: "Text" },
  { type: "website", label: "Web Link" },
  { type: "webpage", label: "Webpage" },
];

export function AddSourceModal({
  open,
  defaultType,
  onOpenChange,
  onSuccess,
}: AddSourceModalProps) {
  const [activeType, setActiveType] = useState<SourceType>(defaultType);
  const [title, setTitle] = useState("");
  const [textContent, setTextContent] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setActiveType(defaultType);
    setErrorMsg("");
  }, [defaultType, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      let result: IngestResult | null = null;

      if (activeType === "pdf") {
        if (!pdfFile) throw new Error("Please select a PDF file.");
        result = await uploadPdf(pdfFile);
        setPdfFile(null);
      } else if (activeType === "text") {
        if (!textContent.trim()) throw new Error("Please enter text content.");
        result = await ingestSource({
          sourceType: "text",
          title: title.trim() || "Untitled Note",
          content: textContent,
        });
        setTitle("");
        setTextContent("");
      } else {
        if (!urlInput.trim()) throw new Error("Please enter a valid URL.");
        result = await ingestSource({
          sourceType: activeType,
          content: urlInput.trim(),
        });
        setUrlInput("");
      }

      if (result?.duplicate) {
        setErrorMsg(result.message || "This source is already indexed.");
        return;
      }

      await onSuccess();
      onOpenChange(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to index source"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-2xl p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Upload / Add Source</DialogTitle>
        </DialogHeader>

        {/* Horizontally scrollable tab switcher on narrow phones, equal grid on sm+ */}
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1 sm:grid sm:grid-cols-5">
          {SOURCE_TABS.map((tab) => (
            <button
              key={tab.type}
              type="button"
              onClick={() => {
                setActiveType(tab.type);
                setErrorMsg("");
              }}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:px-2 ${
                activeType === tab.type
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          {activeType === "pdf" && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-700">
                Choose a PDF file
              </label>
              <Input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </div>
          )}

          {activeType === "text" && (
            <div className="space-y-3">
              <Input
                placeholder="Document title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-base sm:text-sm"
              />
              <Textarea
                rows={5}
                placeholder="Paste your text or notes here..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="text-base sm:text-sm"
              />
            </div>
          )}

          {(activeType === "youtube" ||
            activeType === "webpage" ||
            activeType === "website") && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-700">
                {activeType === "youtube"
                  ? "YouTube Video URL"
                  : activeType === "website"
                  ? "Website Root URL (multi-page crawl)"
                  : "Single Webpage URL"}
              </label>
              <Input
                placeholder={
                  activeType === "youtube"
                    ? "https://youtu.be/..."
                    : "https://example.com"
                }
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="text-base sm:text-sm"
              />
            </div>
          )}

          {errorMsg && (
            <p className="break-words rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-zinc-900 text-white hover:bg-zinc-800"
          >
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {submitting ? "Indexing Source..." : "Index & Save Source"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}