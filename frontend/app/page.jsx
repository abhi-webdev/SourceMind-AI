"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Send,
  FileText,
  Globe,
  Type,
  Video,
  Layers,
  Loader2,
  ExternalLink,
  MessageSquare,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  fetchSources,
  ingestSource,
  uploadPdf,
  deleteSourceById,
  askQuestion,
} from "@/lib/api";

function getSourceIcon(type) {
  switch (type) {
    case "pdf":
      return <FileText className="h-4 w-4 shrink-0 text-red-500" />;
    case "youtube":
      return <Video className="h-4 w-4 shrink-0 text-rose-600" />;
    case "webpage":
    case "website":
      return <Globe className="h-4 w-4 shrink-0 text-blue-500" />;
    default:
      return <Type className="h-4 w-4 shrink-0 text-zinc-500" />;
  }
}

function buildCitationUrl(source) {
  if (!source.sourceUrl) return null;
  if (source.sourceType === "youtube" && source.startTime != null) {
    const seconds = Math.floor(source.startTime);
    const separator = source.sourceUrl.includes("?") ? "&" : "?";
    return `${source.sourceUrl}${separator}t=${seconds}s`;
  }
  return source.sourceUrl;
}

export default function HomePage() {
  const [sources, setSources] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loadingSources, setLoadingSources] = useState(true);

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  // Add Source Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("youtube");
  const [textTitle, setTextTitle] = useState("");
  const [textContent, setTextContent] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [ingesting, setIngesting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function loadSources() {
    setLoadingSources(true);
    try {
      const data = await fetchSources();
      setSources(data);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingSources(false);
    }
  }

  useEffect(() => {
    loadSources();
  }, []);

  function toggleSource(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleDelete(id) {
    try {
      await deleteSourceById(id);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      await loadSources();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleIngest(e) {
    e.preventDefault();
    setIngesting(true);
    setErrorMsg("");

    try {
      if (activeTab === "pdf") {
        if (!pdfFile) throw new Error("Please select a PDF file.");
        await uploadPdf(pdfFile);
        setPdfFile(null);
      } else if (activeTab === "text") {
        if (!textContent.trim()) throw new Error("Please enter text content.");
        await ingestSource({
          sourceType: "text",
          title: textTitle.trim() || "Untitled Note",
          content: textContent,
        });
        setTextTitle("");
        setTextContent("");
      } else {
        if (!urlInput.trim()) throw new Error("Please enter a valid URL.");
        await ingestSource({
          sourceType: activeTab,
          content: urlInput.trim(),
        });
        setUrlInput("");
      }

      setDialogOpen(false);
      await loadSources();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIngesting(false);
    }
  }

  async function handleAsk(e) {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || asking) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setQuestion("");
    setAsking(true);
    setErrorMsg("");

    try {
      const res = await askQuestion({
        question: trimmed,
        sourceIds: selectedIds,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.answer,
          sources: res.sources || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${err.message}`, sources: [] },
      ]);
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="flex h-screen bg-zinc-50 text-zinc-900">
      {/* Sidebar */}
      <aside className="flex w-80 flex-col border-r bg-white">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2 font-semibold">
            <Layers className="h-5 w-5 text-zinc-900" />
            <span>SourceMind AI</span>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger render={<Button size="sm" />}>
  <Plus className="mr-1 h-4 w-4" />
  Add
</DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Add Knowledge Source</DialogTitle>
              </DialogHeader>

              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="youtube">YouTube</TabsTrigger>
                  <TabsTrigger value="pdf">PDF</TabsTrigger>
                  <TabsTrigger value="webpage">Page</TabsTrigger>
                  <TabsTrigger value="website">Site</TabsTrigger>
                  <TabsTrigger value="text">Text</TabsTrigger>
                </TabsList>

                <form onSubmit={handleIngest} className="mt-4 space-y-4">
                  <TabsContent value="youtube" className="mt-0 space-y-2">
                    <Input
                      placeholder="https://youtu.be/..."
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                    />
                  </TabsContent>

                  <TabsContent value="webpage" className="mt-0 space-y-2">
                    <Input
                      placeholder="https://example.com/article"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                    />
                  </TabsContent>

                  <TabsContent value="website" className="mt-0 space-y-2">
                    <Input
                      placeholder="https://docs.example.com"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                    />
                  </TabsContent>

                  <TabsContent value="pdf" className="mt-0 space-y-2">
                    <Input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    />
                  </TabsContent>

                  <TabsContent value="text" className="mt-0 space-y-3">
                    <Input
                      placeholder="Document title"
                      value={textTitle}
                      onChange={(e) => setTextTitle(e.target.value)}
                    />
                    <Textarea
                      rows={5}
                      placeholder="Paste your text here..."
                      value={textContent}
                      onChange={(e) => setTextContent(e.target.value)}
                    />
                  </TabsContent>

                  {errorMsg && (
                    <p className="text-sm text-red-600">{errorMsg}</p>
                  )}

                  <Button type="submit" className="w-full" disabled={ingesting}>
                    {ingesting && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {ingesting ? "Indexing..." : "Index Source"}
                  </Button>
                </form>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>

        <Separator />

        <div className="px-4 py-2 text-xs text-zinc-500 flex items-center justify-between">
          <span>Indexed Sources ({sources.length})</span>
          {selectedIds.length > 0 && (
            <button
              onClick={() => setSelectedIds([])}
              className="text-zinc-900 underline"
            >
              Clear ({selectedIds.length})
            </button>
          )}
        </div>

        <ScrollArea className="flex-1 px-3 pb-4">
          {loadingSources ? (
            <div className="flex items-center justify-center py-10 text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : sources.length === 0 ? (
            <p className="px-2 py-8 text-center text-sm text-zinc-400">
              No sources yet. Click &quot;Add&quot; to index a PDF, URL, or YouTube video.
            </p>
          ) : (
            <div className="space-y-2">
              {sources.map((src) => {
                const checked = selectedIds.includes(src.sourceId);
                return (
                  <Card
                    key={src.sourceId}
                    className={`flex items-start gap-2.5 p-3 transition-colors ${
                      checked ? "border-zinc-900 bg-zinc-50" : "bg-white"
                    }`}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleSource(src.sourceId)}
                      className="mt-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {getSourceIcon(src.sourceType)}
                        <p className="truncate text-sm font-medium">
                          {src.title}
                        </p>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">
                          {src.sourceType}
                        </Badge>
                        <span className="text-[11px] text-zinc-500">
                          {src.chunkCount} chunks
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-zinc-400 hover:text-red-600"
                      onClick={() => handleDelete(src.sourceId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Card>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </aside>

      {/* Main Chat Area */}
      <main className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-white px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-zinc-600">
            <MessageSquare className="h-4 w-4" />
            <span>
              {selectedIds.length === 0
                ? "Querying all indexed sources"
                : `Querying ${selectedIds.length} selected source(s)`}
            </span>
          </div>
        </header>

        <ScrollArea className="flex-1 p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {messages.length === 0 && (
              <div className="py-24 text-center text-zinc-400">
                <p className="text-lg font-medium text-zinc-700">
                  Ask anything about your sources
                </p>
                <p className="mt-1 text-sm">
                  Select specific sources in the sidebar or search across everything.
                </p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-zinc-900 text-white"
                      : "border bg-white text-zinc-800 shadow-sm"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.sources?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t pt-2.5">
                      {msg.sources.map((src) => {
                        const url = buildCitationUrl(src);
                        const label = src.startTimestamp
                          ? `[${src.reference}] ${src.title} (${src.startTimestamp})`
                          : src.pageNumber
                          ? `[${src.reference}] ${src.title} (p.${src.pageNumber})`
                          : `[${src.reference}] ${src.title}`;

                        return url ? (
                          <a
                            key={`${src.sourceId}-${src.reference}`}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border bg-zinc-50 px-2 py-1 text-xs text-zinc-700 hover:bg-zinc-100"
                          >
                            <span className="max-w-[220px] truncate">
                              {label}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <Badge
                            key={`${src.sourceId}-${src.reference}`}
                            variant="outline"
                            className="text-xs font-normal"
                          >
                            {label}
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {asking && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border bg-white px-4 py-3 text-sm text-zinc-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching sources and generating answer...
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <form onSubmit={handleAsk} className="border-t bg-white p-4">
          <div className="mx-auto flex max-w-3xl gap-2">
            <Input
              placeholder="Ask a question about your sources..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={asking}
            />
            <Button type="submit" disabled={asking || !question.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}