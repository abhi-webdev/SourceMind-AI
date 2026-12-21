import prisma from "../../config/prisma.js";

export async function getOrCreateConversation(sourceId, title = null) {
  return await prisma.conversation.upsert({
    where: { sourceId },
    update: {},
    create: { sourceId, title },
  });
}

export async function saveMessage(conversationId, { role, content, sources = null }) {
  return await prisma.message.create({
    data: {
      conversationId,
      role,
      content,
      sources,
    },
  });
}

export async function getHistoryBySourceId(sourceId) {
  const conversation = await prisma.conversation.findUnique({
    where: { sourceId },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!conversation) return [];

  return conversation.messages.map((m) => ({
    id: m.id,
    role: m.role,
    content: m.content,
    sources: m.sources || [],
    createdAt: m.createdAt,
  }));
}

export async function clearHistoryBySourceId(sourceId) {
  await prisma.conversation.deleteMany({
    where: { sourceId },
  });
}