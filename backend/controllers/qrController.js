import crypto from "crypto";
import fs from "fs";
import path from "path";
import QRCode from "qrcode";
import Document from "../models/Document.js";
import QrSession from "../models/QrSession.js";
import User from "../models/User.js";

const uploadsPath = path.resolve("uploads");
const SESSION_HOURS = 2;

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const getFrontendUrl = (req) => {
  return process.env.FRONTEND_URL || req.get("origin") || "http://localhost:5173";
};

const buildDocumentResponse = (document, req, token) => ({
  id: document._id,
  fileName: document.fileName,
  fileSize: document.fileSize,
  status: document.status,
  uploadedAt: document.uploadedAt,
  lastVerifiedAt: document.lastVerifiedAt,
  verificationCount: document.verificationCount,
  documentHash: document.documentHash,
  sector: document.sector,
  description: document.description,
  metadata: document.metadata,
  blockchainData: document.blockchainData,
  downloadUrl: `${req.protocol}://${req.get("host")}/api/qr/access/${token}/documents/${document._id}/download`,
});

const resolveDocumentFilePath = (document) => {
  const candidates = [
    document.filePath,
    document.storedFileName ? path.join(uploadsPath, document.storedFileName) : null,
  ].filter(Boolean);

  const directMatch = candidates.find((candidate) => fs.existsSync(candidate));
  if (directMatch) return directMatch;

  if (!fs.existsSync(uploadsPath)) return null;
  const safeFileName = path.basename(document.fileName);
  const fallback = fs
    .readdirSync(uploadsPath)
    .find((file) => file === safeFileName || file.endsWith(`-${safeFileName}`));

  return fallback ? path.join(uploadsPath, fallback) : null;
};

const getValidSession = async (token) => {
  if (!token) return null;
  const session = await QrSession.findOne({ tokenHash: hashToken(token), revokedAt: { $exists: false } });
  if (!session || session.expiresAt.getTime() < Date.now()) return null;

  const user = await User.findById(session.user);
  if (!user || user.walletAddress !== session.walletAddress) return null;

  session.lastAccessedAt = new Date();
  await session.save();
  return { session, user };
};

export const createQrSession = async (req, res) => {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);

  await QrSession.create({
    tokenHash: hashToken(token),
    user: req.user.id,
    walletAddress: req.user.walletAddress,
    expiresAt,
  });

  const accessUrl = `${getFrontendUrl(req).replace(/\/$/, "")}/qr-access/${token}`;
  const qrCodeDataUrl = await QRCode.toDataURL(accessUrl, {
    margin: 1,
    width: 320,
    color: {
      dark: "#0f172a",
      light: "#ffffff",
    },
  });

  res.status(201).json({ accessUrl, qrCodeDataUrl, expiresAt });
};

export const getQrDocuments = async (req, res) => {
  const valid = await getValidSession(req.params.token);
  if (!valid) {
    return res.status(401).json({ message: "QR session is invalid or expired" });
  }

  const documents = await Document.find({ owner: valid.user._id }).sort({ uploadedAt: -1 });
  res.json({
    walletAddress: valid.user.walletAddress,
    ownerName: valid.user.name,
    expiresAt: valid.session.expiresAt,
    documents: documents.map((document) => buildDocumentResponse(document, req, req.params.token)),
  });
};

export const downloadQrDocument = async (req, res) => {
  const valid = await getValidSession(req.params.token);
  if (!valid) {
    return res.status(401).json({ message: "QR session is invalid or expired" });
  }

  const document = await Document.findOne({ _id: req.params.documentId, owner: valid.user._id });
  if (!document) {
    return res.status(404).json({ message: "Document not found" });
  }

  const filePath = resolveDocumentFilePath(document);
  if (!filePath) {
    return res.status(404).json({ message: "Stored document file is unavailable" });
  }

  res.download(filePath, document.fileName);
};
