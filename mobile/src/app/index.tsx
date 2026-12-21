import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  FileText,
  Globe,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Type,
  Video,
  X,
} from "lucide-react-native";
import { deleteSourceById, fetchSources } from "../lib/api";
import { SourceItem, SourceType } from "../lib/types";

const FILTERS: { label: string; value: SourceType | "all" }[] = [
  { label: "All", value: "all" },
  { label: "PDF", value: "pdf" },
  { label: "YouTube", value: "youtube" },
  { label: "Web", value: "website" },
  { label: "Text", value: "text" },
];

function getSourceMeta(type: SourceType) {
  switch (type) {
    case "pdf":
      return { Icon: FileText, bg: "#fee2e2", color: "#dc2626", label: "PDF" };
    case "youtube":
      return { Icon: Video, bg: "#fce7f3", color: "#db2777", label: "YouTube" };
    case "website":
    case "webpage":
      return { Icon: Globe, bg: "#dbeafe", color: "#2563eb", label: "Web" };
    default:
      return { Icon: Type, bg: "#f3e8ff", color: "#7c3aed", label: "Text" };
  }
}

export default function HomeScreen() {
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<SourceType | "all">("all");

  const loadSources = useCallback(async () => {
    try {
      const data = await fetchSources();
      setSources(data);
    } catch (err) {
      Alert.alert(
        "Connection Error",
        err instanceof Error ? err.message : "Could not load sources."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSources();
  }, [loadSources]);

  const filteredSources = useMemo(() => {
    return sources.filter((item) => {
      const matchesFilter =
        activeFilter === "all" ||
        item.sourceType === activeFilter ||
        (activeFilter === "website" && item.sourceType === "webpage");
      const matchesSearch = item.title
        .toLowerCase()
        .includes(search.trim().toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [sources, activeFilter, search]);

  function handleDelete(item: SourceItem) {
    Alert.alert("Delete Source", `Remove "${item.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteSourceById(item.sourceId);
          loadSources();
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#18181b" />
        <Text style={styles.subtle}>Loading your knowledge base...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Banner */}
      <View style={styles.topSection}>
        <View style={styles.statsRow}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Sparkles size={14} color="#ffffff" />
            </View>
            <Text style={styles.heading}>Your Library</Text>
          </View>
          <Text style={styles.countBadge}>
            {sources.length} {sources.length === 1 ? "source" : "sources"}
          </Text>
        </View>

        {/* Search Input */}
        <View style={styles.searchWrap}>
          <Search size={16} color="#71717a" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search PDFs, videos, or websites..."
            placeholderTextColor="#a1a1aa"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <X size={16} color="#71717a" />
            </Pressable>
          )}
        </View>

        {/* Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((f) => {
            const active = activeFilter === f.value;
            return (
              <Pressable
                key={f.value}
                onPress={() => setActiveFilter(f.value)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Sources List */}
      <FlatList
        data={filteredSources}
        keyExtractor={(item) => item.sourceId}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadSources();
            }}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No matching sources</Text>
            <Text style={styles.subtle}>
              {sources.length === 0
                ? "Tap + below to add a PDF, YouTube video, website, or text."
                : "Try clearing your search or switching the filter."}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const { Icon, bg, color, label } = getSourceMeta(item.sourceType);
          return (
            <Pressable
              style={({ pressed }) => [
                styles.card,
                pressed && styles.cardPressed,
              ]}
              onPress={() =>
                router.push({
                  pathname: "/chat/[sourceId]",
                  params: {
                    sourceId: item.sourceId,
                    title: item.title,
                    sourceType: item.sourceType,
                  },
                })
              }
            >
              <View style={[styles.iconBox, { backgroundColor: bg }]}>
                <Icon size={20} color={color} />
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>{label}</Text>
                  <Text style={styles.dot}>•</Text>
                  <Text style={styles.meta}>{item.chunkCount} chunks</Text>
                </View>
              </View>

              <Pressable
                onPress={() => handleDelete(item)}
                hitSlop={10}
                style={styles.deleteBtn}
              >
                <Trash2 size={16} color="#a1a1aa" />
              </Pressable>
            </Pressable>
          );
        }}
      />

      {/* Floating Add Source Button */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
        onPress={() => router.push("/add-source")}
      >
        <Plus size={24} color="#ffffff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f4f5" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  topSection: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#18181b",
    alignItems: "center",
    justifyContent: "center",
  },
  heading: { fontSize: 18, fontWeight: "700", color: "#18181b" },
  countBadge: {
    fontSize: 12,
    fontWeight: "600",
    color: "#52525b",
    backgroundColor: "#f4f4f5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#f4f4f5",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 14, color: "#18181b" },
  filterRow: { gap: 8, paddingRight: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#f4f4f5",
  },
  pillActive: { backgroundColor: "#18181b" },
  pillText: { fontSize: 13, fontWeight: "500", color: "#52525b" },
  pillTextActive: { color: "#ffffff" },
  list: { padding: 16, paddingBottom: 96, gap: 10 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: { flex: 1, gap: 3 },
  title: { fontSize: 15, fontWeight: "600", color: "#18181b" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaLabel: { fontSize: 12, fontWeight: "600", color: "#52525b" },
  dot: { fontSize: 12, color: "#d4d4d8" },
  meta: { fontSize: 12, color: "#71717a" },
  deleteBtn: { padding: 6 },
  empty: { paddingVertical: 80, paddingHorizontal: 24, alignItems: "center", gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: "#27272a" },
  subtle: { fontSize: 13, color: "#71717a", textAlign: "center" },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#18181b",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});