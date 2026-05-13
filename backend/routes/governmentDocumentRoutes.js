import express from "express";
import authMiddleware from "../middleware/auth.js";
import multer from "../middleware/multer.js";
import {
  createGovernmentDocumentQr,
  downloadGovernmentDocument,
  getGovernmentDocumentHistory,
  getGovernmentDocuments,
  uploadGovernmentDocument,
  verifyGovernmentDocument,
} from "../controllers/governmentDocumentController.js";

const router = express.Router();

router.get("/", authMiddleware, getGovernmentDocuments);
router.post("/upload", authMiddleware, multer.single("document"), uploadGovernmentDocument);
router.post("/verify", authMiddleware, multer.single("document"), verifyGovernmentDocument);
router.get("/:id/history", authMiddleware, getGovernmentDocumentHistory);
router.get("/:id/download", authMiddleware, downloadGovernmentDocument);
router.post("/:id/qr", authMiddleware, createGovernmentDocumentQr);

export default router;
