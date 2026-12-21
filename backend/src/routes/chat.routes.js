import express from 'express';
import { askRag, askRagStream } from '../services/rag.service.js';
import {
  getOrCreateConversation,
  saveMessage,
  getHistoryBySourceId,
  clearHistoryBySourceId,
} from '../services/chatHistory.service.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { question, sourceIds = [], sourceType = null, limit = 5 } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        error: 'question is required',
      });
    }

    const result = await askRag(question, {
      sourceIds,
      sourceType,
      limit,
    });

    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/stream', async (req, res) => {
  const { question, sourceIds, sourceType, limit } = req.body;

  if (!question || !question.trim()) {
    return res
      .status(400)
      .json({ success: false, error: 'Question is required' });
  }

  // SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const primarySourceId =
    Array.isArray(sourceIds) && sourceIds[0] ? sourceIds[0] : 'global';

  try {
    const conversation = await getOrCreateConversation(primarySourceId);

    // 1. Save user message immediately
    await saveMessage(conversation.id, {
      role: 'user',
      content: question,
    });

    // 2. Stream RAG response
    const result = await askRagStream(
      question,
      { sourceIds, sourceType, limit },
      (token) => sendEvent('token', { token }),
    );

    // 3. Save completed assistant message + citations
    await saveMessage(conversation.id, {
      role: 'assistant',
      content: result.answer,
      sources: result.sources,
    });

    sendEvent('done', {
      sources: result.sources,
      rewrittenQuery: result.rewrittenQuery,
    });
  } catch (err) {
    sendEvent('error', { error: err.message || 'Streaming failed' });
  } finally {
    res.end();
  }
});

// Load chat history for a source
router.get('/history/:sourceId', async (req, res) => {
  try {
    const messages = await getHistoryBySourceId(req.params.sourceId);
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Clear chat history for a source
router.delete('/history/:sourceId', async (req, res) => {
  try {
    await clearHistoryBySourceId(req.params.sourceId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;