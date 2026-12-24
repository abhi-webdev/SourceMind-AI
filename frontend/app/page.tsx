"use client";

import { useEffect, useState } from "react";
import { Menu, Layers, Plus } from "lucide-react";
import { SourceSidebar } from "@/components/sourcemind/SourceSidebar";
import { SourceTypeGrid } from "@/components/sourcemind/SourceTypeGrid";
import { AddSourceModal } from "@/components/sourcemind/AddSourceModal";
import { ChatRoom } from "@/components/sourcemind/ChatRoom";
import {
  askQuestionStream,
  deleteSourceById,
  fetchSources,
  fetchChatHistory,
} from "@/lib/api";
import { ChatMessage, SourceItem, SourceType } from "@/lib/types";

export default function HomePage() {
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [loadingSources, setLoadingSources] = useState(true);
  const [activeSource, setActiveSource] = useState<SourceItem | null>(null);

  // Mobile sidebar drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Separate chat history per sourceId
  const [chatBySource, setChatBySource] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [asking, setAsking] = useState(false);

  // Add Source Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<SourceType>("pdf");

  async function loadSources() {
    setLoadingSources(true);
    try {
      const data = await fetchSources();
      setSources(data);
    } finally {
      setLoadingSources(false);
    }
  }

  useEffect(() => {
    loadSources();
  }, []);

  useEffect(() => {
    if (!activeSource) return;
    const sid = activeSource.sourceId;

    // Skip if already loaded in memory
    if (chatBySource[sid]) return;

    fetchChatHistory(sid)
      .then((messages) => {
        setChatBySource((prev) => ({
          ...prev,
          [sid]: messages,
        }));
      })
      .catch((err) => console.error("Failed to load history:", err));
  }, [activeSource, chatBySource]);

  function openAddModal(type: SourceType = "pdf") {
    setModalType(type);
    setModalOpen(true);
    setMobileMenuOpen(false);
  }

  function handleSelectSource(source: SourceItem) {
    setActiveSource(source);
    setMobileMenuOpen(false);
  }

  function handleGoHome() {
    setActiveSource(null);
    setMobileMenuOpen(false);
  }

  async function handleDeleteSource(sourceId: string) {
    await deleteSourceById(sourceId);
    if (activeSource?.sourceId === sourceId) {
      setActiveSource(null);
    }
    await loadSources();
  }

  async function handleSendMessage(question: string) {
    if (!activeSource) return;
    const sid = activeSource.sourceId;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
    };

    const assistantId = crypto.randomUUID();
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      sources: [],
    };

    setChatBySource((prev) => ({
      ...prev,
      [sid]: [...(prev[sid] || []), userMsg, placeholderMsg],
    }));
    setAsking(true);

    try {
      await askQuestionStream(
        { question, sourceIds: [sid] },
        {
          onToken: (token) => {
            setChatBySource((prev) => ({
              ...prev,
              [sid]: (prev[sid] || []).map((m) =>
                m.id === assistantId ? { ...m, content: m.content + token } : m
              ),
            }));
          },
          onDone: ({ sources }) => {
            setChatBySource((prev) => ({
              ...prev,
              [sid]: (prev[sid] || []).map((m) =>
                m.id === assistantId ? { ...m, sources } : m
              ),
            }));
          },
          onError: (errMsg) => {
            setChatBySource((prev) => ({
              ...prev,
              [sid]: (prev[sid] || []).map((m) =>
                m.id === assistantId
                  ? { ...m, content: `Error: ${errMsg}` }
                  : m
              ),
            }));
          },
        }
      );
    } catch (err) {
      setChatBySource((prev) => ({
        ...prev,
        [sid]: (prev[sid] || []).map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: `Error: ${
                  err instanceof Error ? err.message : "Something went wrong"
                }`,
              }
            : m
        ),
      }));
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-zinc-50 text-zinc-900">
      <SourceSidebar
        sources={sources}
        activeSourceId={activeSource?.sourceId ?? null}
        loading={loadingSources}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectSource={handleSelectSource}
        onGoHome={handleGoHome}
        onOpenAddModal={openAddModal}
        onDeleteSource={handleDeleteSource}
      />

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Compact Mobile Top Bar (only shown on Home when no chat is open) */}
        {!activeSource && (
          <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 md:hidden">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                aria-label="Open sources menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-white">
                  <Layers className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm font-semibold text-zinc-900">
                  SourceMind AI
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openAddModal("pdf")}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white hover:bg-zinc-800"
              aria-label="Add source"
            >
              <Plus className="h-4 w-4" />
            </button>
          </header>
        )}

        {activeSource ? (
          <ChatRoom
            source={activeSource}
            messages={chatBySource[activeSource.sourceId] || []}
            asking={asking}
            onSendMessage={handleSendMessage}
            onBack={() => setActiveSource(null)}
            onOpenMenu={() => setMobileMenuOpen(true)}
          />
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
            <SourceTypeGrid onSelectType={openAddModal} />
          </div>
        )}
      </main>

      <AddSourceModal
        open={modalOpen}
        defaultType={modalType}
        onOpenChange={setModalOpen}
        onSuccess={loadSources}
      />
    </div>
  );
}