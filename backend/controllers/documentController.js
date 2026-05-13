import fs from "fs";
import path from "path";
import Document from "../models/Document.js";
import VerificationLog from "../models/VerificationLog.js";
import { hashBuffer } from "../services/hashService.js";
import { registerDocumentOnChain, verifyDocumentOnChain } from "../services/contractService.js";

const uploadsPath = path.resolve("uploads");

const parseMetadata = (metadata) => {
  if (!metadata) return {};
  if (typeof metadata === "object") return metadata;
  try {
    return JSON.parse(metadata);
  } catch {
    return {};
  }
};

export const uploadDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Document file is required" });
  }

  const fileBuffer = fs.readFileSync(req.file.path);
  const documentHash = hashBuffer(fileBuffer);
  const existing = await Document.findOne({ documentHash });
  if (existing) {
    return res.status(409).json({ message: "Document already registered" });
  }

  const metadata = parseMetadata(req.body.metadata);
  const blockchainResponse = await registerDocumentOnChain(documentHash, metadata, req.user.walletAddress);
  const document = await Document.create({
    documentHash,
    fileName: req.file.originalname,
    storedFileName: req.file.filename,
    filePath: req.file.path,
    mimeType: req.file.mimetype,
    fileSize: req.file.size,
    owner: req.user.id,
    sector: req.body.sector,
    description: req.body.description,
    metadata,
    blockchainData: {
      transactionHash: blockchainResponse.transactionHash,
      blockNumber: blockchainResponse.blockNumber,
      smartContractAddress: blockchainResponse.contractAddress,
      timestamp: new Date(),
    },
  });

  res.status(201).json(document);
};

export const getDocuments = async (req, res) => {
  const documents = await Document.find({
    owner: req.user.id,
    sector: { $ne: "government" },
  }).sort({ uploadedAt: -1 });
  res.json(documents);
};

export const getDocumentById = async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document) {
    return res.status(404).json({ message: "Document not found" });
  }
  if (document.owner.toString() !== req.user.id) {
    return res.status(403).json({ message: "Access denied" });
  }
  res.json(document);
};

export const verifyDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Document file is required" });
  }

  const fileBuffer = fs.readFileSync(req.file.path);
  const uploadedHash = hashBuffer(fileBuffer);
  const document = await Document.findOne({ documentHash: uploadedHash });
  let result = "not_found";

  if (document) {
    const onChain = await verifyDocumentOnChain(uploadedHash);
    result = onChain ? "valid" : "tampered";
    document.status = onChain ? "verified" : "tampered";
    document.lastVerifiedAt = new Date();
    document.verificationCount += 1;
    await document.save();
  }

  await VerificationLog.create({
    documentHash: document ? document.documentHash : uploadedHash,
    verifier: req.user.id,
    result,
    uploadedFileHash: uploadedHash,
    ipAddress: req.ip,
    userAgent: req.get("User-Agent") || "unknown",
  });

  res.json({ result, document: document || null });
};

export const getDocumentHistory = async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document) {
    return res.status(404).json({ message: "Document not found" });
  }
  if (document.owner.toString() !== req.user.id) {
    return res.status(403).json({ message: "Access denied" });
  }

  const logs = await VerificationLog.find({ documentHash: document.documentHash }).sort({ timestamp: -1 });
  res.json({ document, logs });
};

export const deleteDocument = async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document) {
    return res.status(404).json({ message: "Document not found" });
  }
  if (document.owner.toString() !== req.user.id) {
    return res.status(403).json({ message: "Access denied" });
  }

  await document.remove();
  res.json({ message: "Document deleted" });
};
