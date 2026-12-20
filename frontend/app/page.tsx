"use client";

import { useEffect, useState } from "react";
import { SourceSidebar } from "@/components/sourcemind/SourceSidebar";
import { SourceTypeGrid } from "@/components/sourcemind/SourceTypeGrid";
import { AddSourceModal } from "@/components/sourcemind/AddSourceModal";
import { ChatRoom } from "@/components/sourcemind/ChatRoom";
import {
  askQuestion,
  deleteSourceById,
  fetchSources,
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

    setChatBySource((prev) => ({
      ...prev,
      [sid]: [...(prev[sid] || []), userMsg],
    }));
    setAsking(true);

    try {
      const res = await askQuestion({
        question,
        sourceIds: [sid],
      });

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: res.answer,
        sources: res.sources,
      };

      setChatBySource((prev) => ({
        ...prev,
        [sid]: [...(prev[sid] || []), assistantMsg],
      }));
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Error: ${
          err instanceof Error ? err.message : "Something went wrong"
        }`,
      };
      setChatBySource((prev) => ({
        ...prev,
        [sid]: [...(prev[sid] || []), errorMsg],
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

      <main className="flex-1 overflow-y-auto">
        {activeSource ? (
          <ChatRoom
            source={activeSource}
            messages={chatBySource[activeSource.sourceId] || []}
            asking={asking}
            onSendMessage={handleSendMessage}
            onBack={() => setActiveSource(null)}
          />
        ) : (
          <SourceTypeGrid onSelectType={openAddModal} />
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