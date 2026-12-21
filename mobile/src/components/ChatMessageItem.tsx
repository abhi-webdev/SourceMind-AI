import { ScrollView, StyleSheet, Text, View } from "react-native";
import Markdown from "react-native-markdown-display";
import { ChatMessage } from "../lib/types";

export function ChatMessageItem({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{message.content}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.assistantWrap}>
      <View style={styles.assistantBubble}>
        <Markdown style={markdownStyles}>
          {message.content || "Thinking..."}
        </Markdown>
      </View>

      {message.sources && message.sources.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.citationsRow}
        >
          {message.sources.map((src) => {
            const meta = src.startTimestamp
              ? src.startTimestamp
              : src.pageNumber
              ? `p.${src.pageNumber}`
              : `#${src.chunkIndex ?? 0}`;

            return (
              <View
                key={`${src.sourceId}-${src.reference}`}
                style={styles.chip}
              >
                <View style={styles.chipNum}>
                  <Text style={styles.chipNumText}>{src.reference}</Text>
                </View>
                <Text style={styles.chipText} numberOfLines={1}>
                  {src.title} · {meta}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: { alignItems: "flex-end", marginBottom: 14 },
  userBubble: {
    backgroundColor: "#18181b",
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: 15,
    paddingVertical: 11,
    maxWidth: "82%",
  },
  userText: { color: "#ffffff", fontSize: 14.5, lineHeight: 21 },
  assistantWrap: { marginBottom: 18, gap: 8 },
  assistantBubble: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  citationsRow: { gap: 6, paddingRight: 12 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
    maxWidth: 220,
  },
  chipNum: {
    width: 17,
    height: 17,
    borderRadius: 999,
    backgroundColor: "#18181b",
    alignItems: "center",
    justifyContent: "center",
  },
  chipNumText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  chipText: { fontSize: 11.5, color: "#3f3f46", fontWeight: "500", flexShrink: 1 },
});

const markdownStyles = {
  body: { color: "#18181b", fontSize: 14.5, lineHeight: 22 },
  strong: { fontWeight: "700" as const },
  bullet_list: { marginVertical: 4 },
  code_inline: {
    backgroundColor: "#f4f4f5",
    color: "#be123c",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
    fontSize: 13,
  },
  fence: {
    backgroundColor: "#18181b",
    color: "#f4f4f5",
    borderRadius: 10,
    padding: 12,
    fontSize: 12.5,
  },
};