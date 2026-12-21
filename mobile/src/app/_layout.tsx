import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#ffffff" },
        headerTintColor: "#18181b",
        headerTitleStyle: { fontWeight: "600", fontSize: 16 },
        contentStyle: { backgroundColor: "#fafafa" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "SourceMind AI" }} />
      <Stack.Screen name="chat/[sourceId]" options={{ title: "Chat" }} />
    </Stack>
  );
}