import express from "express";
import multer from "../middleware/multer.js";
import authMiddleware from "../middleware/auth.js";
import {
  uploadDocument,
  getDocuments,
  getDocumentById,
  verifyDocument,
  getDocumentHistory,
  deleteDocument,
} from "../controllers/documentController.js";

const router = express.Router();

router.post("/upload", authMiddleware, multer.single("document"), uploadDocument);
router.get("/", authMiddleware, getDocuments);
router.get("/:id", authMiddleware, getDocumentById);
router.post("/verify", authMiddleware, multer.single("document"), verifyDocument);
router.get("/history/:id", authMiddleware, getDocumentHistory);
router.delete("/:id", authMiddleware, deleteDocument);

export default router;
