import express from "express"
import {askRag, askRagStream} from "../services/rag.service.js"

const router = express.Router()

router.post("/", async(req, res) => {
    try {
        const {question, sourceIds=[], sourceType = null, limit=5} = req.body

        if (!question || !question.trim()) {
            return res.status(400).json({
                success: false,
                error: "question is required"
            });
        }

        const result = await askRag(question, {
            sourceIds,
            sourceType,
            limit
        });

        res.json({ success: true, ...result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
})


router.post("/stream", async (req, res) => {
  const { question, sourceIds, sourceType, limit } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ success: false, error: "Question is required" });
  }

  // SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const result = await askRagStream(
      question,
      { sourceIds, sourceType, limit },
      (token) => sendEvent("token", { token })
    );

    sendEvent("done", {
      sources: result.sources,
      rewrittenQuery: result.rewrittenQuery,
    });
  } catch (err) {
    sendEvent("error", { error: err.message || "Streaming failed" });
  } finally {
    res.end();
  }
});

export default router