"use client";

import { useEffect, useState } from "react";
import { SourceSidebar } from "@/components/sourcemind/SourceSidebar";
import { SourceTypeGrid } from "@/components/sourcemind/SourceTypeGrid";
import { AddSourceModal } from "@/components/sourcemind/AddSourceModal";
import { ChatRoom } from "@/components/sourcemind/ChatRoom";
import {
  askQuestion,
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
      .catch((err) => console.error('Failed to load history:', err));
  }, [activeSource]);


  function openAddModal(type: SourceType = "pdf") {
    setModalType(type);
    setModalOpen(true);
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
    <div className="flex h-screen overflow-hidden bg-zinc-50 text-zinc-900">
      <SourceSidebar
        sources={sources}
        activeSourceId={activeSource?.sourceId ?? null}
        loading={loadingSources}
        onSelectSource={setActiveSource}
        onGoHome={() => setActiveSource(null)}
        onOpenAddModal={openAddModal}
        onDeleteSource={handleDeleteSource}
      />

      <main className="flex flex-1 flex-col overflow-hidden">
        {activeSource ? (
          <ChatRoom
            source={activeSource}
            messages={chatBySource[activeSource.sourceId] || []}
            asking={asking}
            onSendMessage={handleSendMessage}
            onBack={() => setActiveSource(null)}
          />
        ) : (
          <div className="flex-1 overflow-y-auto">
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