import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import { FileText, Globe, Type, Video, Upload } from "lucide-react-native";
import {
  ingestPdfFile,
  ingestTextSource,
  ingestUrlSource,
} from "../lib/api";

type TabType = "pdf" | "youtube" | "website" | "text";

const TABS: { id: TabType; label: string; Icon: typeof FileText }[] = [
  { id: "pdf", label: "PDF", Icon: FileText },
  { id: "youtube", label: "YouTube", Icon: Video },
  { id: "website", label: "Website", Icon: Globe },
  { id: "text", label: "Text", Icon: Type },
];

export default function AddSourceScreen() {
  const [tab, setTab] = useState<TabType>("pdf");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [selectedPdf, setSelectedPdf] = useState<{
    uri: string;
    name: string;
    mimeType?: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handlePickPdf() {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setSelectedPdf({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
      });
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      let res;
      if (tab === "pdf") {
        if (!selectedPdf) {
          Alert.alert("Select a PDF", "Please pick a PDF file first.");
          return;
        }
        res = await ingestPdfFile(selectedPdf);
      } else if (tab === "youtube" || tab === "website") {
        if (!url.trim()) {
          Alert.alert("URL required", "Please paste a valid URL.");
          return;
        }
        res = await ingestUrlSource({
          type: tab,
          url: url.trim(),
          title: title.trim() || undefined,
        });
      } else {
        if (!title.trim() || !text.trim()) {
          Alert.alert("Missing fields", "Enter both a title and text.");
          return;
        }
        res = await ingestTextSource({
          title: title.trim(),
          text: text.trim(),
        });
      }

      if (res?.status === "duplicate") {
        Alert.alert("Already Indexed", "This source already exists in your library.");
      } else {
        Alert.alert("Source Added", "Indexed successfully!", [
          { text: "Done", onPress: () => router.back() },
        ]);
      }
    } catch (err) {
      Alert.alert(
        "Upload Failed",
        err instanceof Error ? err.message : "Could not add source."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Type Selector */}
      <View style={styles.tabRow}>
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <Pressable
              key={id}
              onPress={() => setTab(id)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Icon size={16} color={active ? "#ffffff" : "#52525b"} />
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Form Card */}
      <View style={styles.card}>
        {tab === "pdf" && (
          <View style={styles.section}>
            <Text style={styles.label}>Upload PDF Document</Text>
            <Pressable style={styles.pickerBox} onPress={handlePickPdf}>
              <Upload size={22} color="#52525b" />
              <Text style={styles.pickerTitle}>
                {selectedPdf ? selectedPdf.name : "Tap to choose a PDF file"}
              </Text>
              <Text style={styles.pickerSub}>
                {selectedPdf ? "Tap to replace file" : "Stored locally on device"}
              </Text>
            </Pressable>
          </View>
        )}

        {(tab === "youtube" || tab === "website") && (
          <View style={styles.section}>
            <Text style={styles.label}>
              {tab === "youtube" ? "YouTube Video URL" : "Website URL"}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={
                tab === "youtube"
                  ? "https://youtu.be/..."
                  : "https://react.dev/blog"
              }
              placeholderTextColor="#a1a1aa"
              value={url}
              onChangeText={setUrl}
              autoCapitalize="none"
              keyboardType="url"
            />
            <Text style={styles.label}>Custom Title (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. React Docs Notes"
              placeholderTextColor="#a1a1aa"
              value={title}
              onChangeText={setTitle}
            />
          </View>
        )}

        {tab === "text" && (
          <View style={styles.section}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. OOP Interview Notes"
              placeholderTextColor="#a1a1aa"
              value={title}
              onChangeText={setTitle}
            />
            <Text style={styles.label}>Content</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Paste your notes, articles, or code explanations..."
              placeholderTextColor="#a1a1aa"
              value={text}
              onChangeText={setText}
              multiline
              textAlignVertical="top"
            />
          </View>
        )}

        <Pressable
          style={[styles.submitBtn, submitting && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.submitText}>Index Source</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f4f5" },
  content: { padding: 16, gap: 16 },
  tabRow: { flexDirection: "row", gap: 8 },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
  },
  tabActive: { backgroundColor: "#18181b", borderColor: "#18181b" },
  tabText: { fontSize: 12.5, fontWeight: "600", color: "#52525b" },
  tabTextActive: { color: "#ffffff" },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    gap: 16,
  },
  section: { gap: 10 },
  label: { fontSize: 13.5, fontWeight: "600", color: "#27272a" },
  input: {
    backgroundColor: "#f4f4f5",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: "#18181b",
  },
  textArea: { minHeight: 150 },
  pickerBox: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#d4d4d8",
    borderRadius: 14,
    paddingVertical: 32,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fafafa",
  },
  pickerTitle: { fontSize: 14, fontWeight: "600", color: "#18181b", textAlign: "center" },
  pickerSub: { fontSize: 12, color: "#71717a" },
  submitBtn: {
    backgroundColor: "#18181b",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: "#ffffff", fontSize: 15, fontWeight: "600" },
});