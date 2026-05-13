import express from "express";
import authMiddleware from "../middleware/auth.js";
import { createQrSession, downloadQrDocument, getQrDocuments } from "../controllers/qrController.js";

const router = express.Router();

router.post("/sessions", authMiddleware, createQrSession);
router.get("/access/:token/documents", getQrDocuments);
router.get("/access/:token/documents/:documentId/download", downloadQrDocument);

export default router;
