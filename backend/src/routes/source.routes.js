import express from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs/promises";
import {ingestSource} from "../services/ingestion.service.js"
import { listSources, deleteSource } from "../services/vector.service.js";

const router = express.Router()

const uploads = multer({
    dest: "uploads/",
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf" || path.extname(file.originalname).toLowerCase() === ".pdf") {
            cb(null, true)
        } else {
            cb(new Error("Only PDF files are allowed"));
        }
    }
})

//  GET API source -> List all Indexed source

router.get("/", async(req, res) => {
    try {
        const sources = await listSources()
        res.json({ success: true, count: sources.length, sources })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
})

// POST /api/sources/ingest - Ingest text, webpage, website, or youtube

router.post("/ingest", async(req, res) => {
    try {
        const { sourceType, content, title } = req.body;

        if (!sourceType && !content) {
            return res.status(400).json({
                success: false,
                error: "sourceType and content are required"
            })
        }

        const result = await ingestSource({
            sourceType, content, title
        })

        res.status(201).json({ success: true, data: result })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
})


// POST /api/sources/upload-pdf - Upload and index a PDF file
router.post("/upload-pdf", uploads.single("file"), async(req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: "No PDF file uploaded" });
    }

    const tempPath = req.file.path

    try {
        const result = await ingestSource({
            sourceType: "pdf",
            content: tempPath,
            title: req.file.originalname
        })

        res.status(201).json({ success: true, data: result });
    } catch (error) {

        console.error("PDF upload error:", error?.response?.data || error);
        res.status(500).json({ success: false, error: error.message });
        
    } finally {
        await fs.unlink(tempPath).catch(() => {});
    }
})


// DELETE /api/source/:sourceId -> Delete the source and its Qdrant vector

router.delete("/:sourceId", async(req, res) => {
    try {
        const {sourceId} = req.params
        await deleteSource(sourceId)
        res.json({ success: true, message: `Deleted source ${sourceId}` });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
})

export default router