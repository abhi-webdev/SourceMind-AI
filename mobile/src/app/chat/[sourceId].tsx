import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { ArrowUp, Sparkles, Trash2 } from "lucide-react-native";
import {
  askQuestionStream,
  clearChatHistory,
  fetchChatHistory,
} from "../../lib/api";
import { ChatMessage } from "../../lib/types";
import { ChatMessageItem } from "../../components/ChatMessageItem";

const STARTER_PROMPTS = [
  "Summarize the key points",
  "Explain the main concepts simply",
  "Give me 5 important takeaways",
];

export default function ChatScreen() {
  const { sourceId, title } = useLocalSearchParams<{
    sourceId: string;
    title?: string;
  }>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [asking, setAsking] = useState(false);
  const [loading, setLoading] = useState(true);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (!sourceId) return;
    fetchChatHistory(sourceId)
      .then(setMessages)
      .catch((err) => console.error("History error:", err))
      .finally(() => setLoading(false));
  }, [sourceId]);

  function handleClear() {
    Alert.alert("Clear Chat", "Delete all messages for this source?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          await clearChatHistory(sourceId);
          setMessages([]);
        },
      },
    ]);
  }

  async function handleSend(customPrompt?: string) {
    const trimmed = (customPrompt ?? input).trim();
    if (!trimmed || asking || !sourceId) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const assistantId = `a-${Date.now()}`;
    const placeholder: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      sources: [],
    };

    if (!customPrompt) setInput("");
    setMessages((prev) => [...prev, userMsg, placeholder]);
    setAsking(true);

    try {
      await askQuestionStream(
        { question: trimmed, sourceIds: [sourceId] },
        {
          onToken: (token) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + token } : m
              )
            );
          },
          onDone: ({ sources }) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, sources } : m))
            );
          },
          onError: (errMsg) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: `Error: ${errMsg}` } : m
              )
            );
          },
        }
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: `Error: ${
                  err instanceof Error ? err.message : "Failed to stream"
                }`,
              }
            : m
        )
      );
    } finally {
      setAsking(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <Stack.Screen
        options={{
          title: title || "Chat",
          headerRight: () => (
            <Pressable onPress={handleClear} hitSlop={10}>
              <Trash2 size={20} color="#71717a" />
            </Pressable>
          ),
        }}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#18181b" />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
          renderItem={({ item }) => <ChatMessageItem message={item} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Sparkles size={22} color="#18181b" />
              </View>
              <Text style={styles.emptyTitle}>
                Ask about "{title || "this source"}"
              </Text>
              <Text style={styles.subtle}>
                Answers stream live with verified citations.
              </Text>

              <View style={styles.suggestions}>
                {STARTER_PROMPTS.map((prompt) => (
                  <Pressable
                    key={prompt}
                    style={({ pressed }) => [
                      styles.suggestionChip,
                      pressed && { opacity: 0.7 },
                    ]}
                    onPress={() => handleSend(prompt)}
                  >
                    <Text style={styles.suggestionText}>{prompt}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
        />
      )}

      <View style={styles.composerWrap}>
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            placeholder="Ask a follow-up question..."
            placeholderTextColor="#a1a1aa"
            value={input}
            onChangeText={setInput}
            multiline
            editable={!asking}
          />
          <Pressable
            style={[
              styles.sendBtn,
              (!input.trim() || asking) && styles.sendBtnDisabled,
            ]}
            onPress={() => handleSend()}
            disabled={!input.trim() || asking}
          >
            {asking ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <ArrowUp size={18} color="#ffffff" />
            )}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f4f5" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, paddingBottom: 10 },
  empty: { paddingVertical: 64, paddingHorizontal: 16, alignItems: "center", gap: 8 },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: "#18181b", textAlign: "center" },
  subtle: { fontSize: 13.5, color: "#71717a", textAlign: "center" },
  suggestions: { width: "100%", gap: 8, marginTop: 18 },
  suggestionChip: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  suggestionText: { fontSize: 13.5, fontWeight: "500", color: "#27272a" },
  composerWrap: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: "#f4f4f5",
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    fontSize: 14.5,
    color: "#18181b",
    paddingVertical: 4,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#18181b",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: { backgroundColor: "#d4d4d8" },
});