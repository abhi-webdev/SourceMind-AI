import express from "express"
import {askRag} from "../services/rag.service.js"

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

export default router