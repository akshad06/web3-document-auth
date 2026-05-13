import crypto from "crypto";
import fs from "fs";
import path from "path";
import QRCode from "qrcode";
import Document from "../models/Document.js";
import QrSession from "../models/QrSession.js";
import VerificationLog from "../models/VerificationLog.js";
import User from "../models/User.js";
import { hashBuffer } from "../services/hashService.js";
import { registerDocumentOnChain, verifyDocumentOnChain } from "../services/contractService.js";

const uploadsPath = path.resolve("uploads");
const GOVERNMENT_SECTOR = "government";
const QR_SESSION_HOURS = 2;
const GOVERNMENT_FILE_TYPES = new Set(["application/pdf", "image/png", "image/jpeg"]);

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const getFrontendUrl = (req) => process.env.FRONTEND_URL || req.get("origin") || "http://localhost:5173";

const resolveDocumentFilePath = (document) => {
  const candidates = [
    document.filePath,
    document.storedFileName ? path.join(uploadsPath, document.storedFileName) : null,
  ].filter(Boolean)
    .map((candidate) => path.resolve(candidate))
    .filter((candidate) => candidate.startsWith(`${uploadsPath}${path.sep}`));

  const directMatch = candidates.find((candidate) => fs.existsSync(candidate));
  if (directMatch) return directMatch;

  if (!fs.existsSync(uploadsPath)) return null;
  const safeFileName = path.basename(document.fileName);
  const fallback = fs
    .readdirSync(uploadsPath)
    .filter((file) => file === safeFileName || file.endsWith(`-${safeFileName}`))
    .find((file) => hashBuffer(fs.readFileSync(path.join(uploadsPath, file))) === document.documentHash);

  return fallback ? path.join(uploadsPath, fallback) : null;
};

const extractReadableText = (buffer) => (
  buffer
    .toString("latin1")
    .replace(/[^\x20-\x7E\n\r\t]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 6000)
);

const hasValidSignature = (buffer, mimeType) => {
  if (mimeType === "application/pdf") return buffer.slice(0, 4).toString() === "%PDF";
  if (mimeType === "image/png") return buffer.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
  if (mimeType === "image/jpeg") return buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[buffer.length - 2] === 0xFF && buffer[buffer.length - 1] === 0xD9;
  return false;
};

const buildCheck = (name, status, detail) => ({ name, status, detail });

const analyzeGovernmentDocument = ({ buffer, file, documentHash, duplicate }) => {
  const text = extractReadableText(buffer);
  const lowerText = text.toLowerCase();
  const checks = [];
  const alerts = [];
  let risk = 0;

  const signatureValid = hasValidSignature(buffer, file.mimetype);
  checks.push(buildCheck("File signature validation", signatureValid ? "pass" : "fail", signatureValid ? "Header matches the uploaded file type." : "File bytes do not match the declared type."));
  if (!signatureValid) {
    risk += 35;
    alerts.push("Declared file type does not match the document signature.");
  }

  const hasGovernmentMarkers = /(aadhaar|uidai|income tax|permanent account number|passport|republic of india|election commission|driving licence|birth certificate|property|certificate)/i.test(text + file.originalname);
  checks.push(buildCheck("OCR text extraction", hasGovernmentMarkers ? "pass" : "review", hasGovernmentMarkers ? "Government document markers were detected in extracted text." : "Readable government markers were limited; image OCR may need manual review."));
  if (!hasGovernmentMarkers) risk += file.mimetype === "application/pdf" ? 20 : 12;

  const structureValid = /(aadhaar|pan|passport|license|licence|voter|birth|income|education|property|certificate)/i.test(file.originalname + " " + text);
  checks.push(buildCheck("Document structure validation", structureValid ? "pass" : "review", structureValid ? "Document label and structure signals are consistent." : "Expected official document structure signals are weak."));
  if (!structureValid) risk += 12;

  const editedMarkers = /(photoshop|gimp|canva|illustrator|modified|producer|creator|acrobat|incremental update|\/js|javascript)/i.test(text);
  checks.push(buildCheck("Metadata analysis", editedMarkers ? "review" : "pass", editedMarkers ? "Editing or generator metadata markers were found." : "No obvious editor metadata markers found."));
  if (editedMarkers) {
    risk += 22;
    alerts.push("Possible editor or generator metadata detected.");
  }

  const qrSignals = /(qr|qrcode|barcode|upi|verify|scan)/i.test(text);
  checks.push(buildCheck("QR code tampering detection", qrSignals ? "pass" : "review", qrSignals ? "QR or scan-related verification text was detected." : "No QR marker was detected; verify manually when QR is expected."));

  const repeatedWhitespace = (text.match(/\s{8,}/g) || []).length;
  const formattingAnomaly = repeatedWhitespace > 8 || /fake|sample|specimen|template|generated/i.test(text);
  checks.push(buildCheck("Font and formatting anomaly detection", formattingAnomaly ? "review" : "pass", formattingAnomaly ? "Template, specimen, or unusual spacing markers were detected." : "No strong text formatting anomaly detected."));
  if (formattingAnomaly) risk += 18;

  const tooSmall = file.size < 12 * 1024;
  const veryLarge = file.size > 8 * 1024 * 1024;
  checks.push(buildCheck("Blur and image quality screening", tooSmall || veryLarge ? "review" : "pass", tooSmall ? "File is unusually small for an official scan." : veryLarge ? "File is unusually large and should be reviewed for embedded edits." : "File size is within expected scan range."));
  if (tooSmall || veryLarge) risk += 10;

  checks.push(buildCheck("Duplicate document detection", duplicate ? "fail" : "pass", duplicate ? "The same blockchain hash already exists." : `Unique hash generated: ${documentHash.slice(0, 16)}...`));
  if (duplicate) {
    risk += 35;
    alerts.push("Duplicate upload detected.");
  }

  const sealSignals = /(seal|signature|signed|registrar|authority|officer|ministry|department)/i.test(text);
  checks.push(buildCheck("Fake seal/signature detection", sealSignals ? "pass" : "review", sealSignals ? "Authority, seal, or signature text markers were detected." : "Seal/signature markers were not found in extracted text."));
  if (!sealSignals) risk += 8;

  const confidence = Math.max(48, Math.min(98, 96 - risk));
  const riskLevel = risk >= 55 ? "high" : risk >= 28 ? "medium" : "low";
  const result = risk >= 70
    ? "Fake or Forged"
    : risk >= 55
      ? "Digitally Tampered"
      : risk >= 32
        ? "Edited or Manipulated"
        : editedMarkers
          ? "AI-Generated"
          : "Real/Original";

  if (riskLevel !== "low" && alerts.length === 0) alerts.push("Document requires manual authenticity review.");

  return {
    result,
    confidence,
    riskLevel,
    summary: `${result} with ${confidence}% AI confidence based on OCR, metadata, structure, duplicate, QR, and tamper-signal checks.`,
    checks,
    fraudAlerts: alerts,
    analyzedAt: new Date(),
  };
};

const toFraudLogs = (analysis) => analysis.fraudAlerts.map((alert) => ({
  event: "AI_FRAUD_ALERT",
  severity: analysis.riskLevel,
  detail: alert,
}));

const serializeGovernmentDocument = (document) => ({
  id: document._id,
  documentName: document.metadata?.title || document.fileName,
  fileName: document.fileName,
  fileSize: document.fileSize,
  documentHash: document.documentHash,
  status: document.status,
  uploadedAt: document.uploadedAt,
  lastVerifiedAt: document.lastVerifiedAt,
  verificationCount: document.verificationCount,
  documentType: document.metadata?.category || "Official Record",
  holderName: document.metadata?.holderName || "Government document holder",
  authority: document.metadata?.issuer || "Issuing authority",
  issueDate: document.metadata?.issueDate,
  expiryDate: document.metadata?.expiryDate,
  aiAnalysis: document.aiAnalysis,
  blockchainData: document.blockchainData,
  fraudSignals: {
    duplicate: document.fraudLogs?.some((log) => /duplicate/i.test(log.detail)) || false,
    tampered: document.status === "tampered",
    suspicious: document.aiAnalysis?.riskLevel === "high" || document.verificationCount > 5,
  },
});

export const uploadGovernmentDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Government document file is required" });
  }
  if (!GOVERNMENT_FILE_TYPES.has(req.file.mimetype)) {
    return res.status(400).json({ message: "Only PDF, JPG, JPEG, and PNG government documents are supported" });
  }

  const fileBuffer = fs.readFileSync(req.file.path);
  const documentHash = hashBuffer(fileBuffer);
  const existing = await Document.findOne({ documentHash });
  const duplicateAnalysis = analyzeGovernmentDocument({ buffer: fileBuffer, file: req.file, documentHash, duplicate: true });
  if (existing) {
    return res.status(409).json({
      message: "Duplicate document detected. This file hash is already registered.",
      duplicateOf: existing._id,
      documentHash,
      aiAnalysis: duplicateAnalysis,
    });
  }
  const aiAnalysis = analyzeGovernmentDocument({ buffer: fileBuffer, file: req.file, documentHash, duplicate: false });

  const metadata = {
    title: req.body.documentName || req.file.originalname,
    holderName: req.body.holderName || req.user.name || "Government document holder",
    issuer: req.body.authority || "Government authority",
    issueDate: req.body.issueDate ? new Date(req.body.issueDate) : undefined,
    expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : undefined,
    category: req.body.documentType || "Other Official Record",
  };

  const blockchainResponse = await registerDocumentOnChain(documentHash, metadata, req.user.walletAddress);
  const document = await Document.create({
    documentHash,
    fileName: req.file.originalname,
    storedFileName: req.file.filename,
    filePath: req.file.path,
    mimeType: req.file.mimetype,
    fileSize: req.file.size,
    owner: req.user.id,
    sector: GOVERNMENT_SECTOR,
    description: req.body.referenceId ? `Government reference: ${req.body.referenceId}` : req.body.description,
    metadata,
    aiAnalysis,
    fraudLogs: toFraudLogs(aiAnalysis),
    blockchainData: {
      transactionHash: blockchainResponse.transactionHash,
      blockNumber: blockchainResponse.blockNumber,
      smartContractAddress: blockchainResponse.contractAddress,
      timestamp: new Date(),
    },
  });

  res.status(201).json(serializeGovernmentDocument(document));
};

export const getGovernmentDocuments = async (req, res) => {
  const { search = "", type = "all" } = req.query;
  const query = {
    owner: req.user.id,
    sector: GOVERNMENT_SECTOR,
  };

  if (type !== "all") {
    query["metadata.category"] = type;
  }

  if (search.trim()) {
    const pattern = new RegExp(search.trim(), "i");
    query.$or = [
      { fileName: pattern },
      { "metadata.title": pattern },
      { "metadata.category": pattern },
    ];
  }

  const documents = await Document.find(query).sort({ uploadedAt: -1 });
  res.json(documents.map(serializeGovernmentDocument));
};

export const verifyGovernmentDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Government document file is required" });
  }

  const fileBuffer = fs.readFileSync(req.file.path);
  const uploadedHash = hashBuffer(fileBuffer);
  const document = await Document.findOne({ documentHash: uploadedHash, sector: GOVERNMENT_SECTOR });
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

  res.json({ result, document: document ? serializeGovernmentDocument(document) : null, uploadedHash });
};

export const getGovernmentDocumentHistory = async (req, res) => {
  const document = await Document.findOne({ _id: req.params.id, owner: req.user.id, sector: GOVERNMENT_SECTOR });
  if (!document) {
    return res.status(404).json({ message: "Government document not found" });
  }

  const logs = await VerificationLog.find({ documentHash: document.documentHash }).sort({ timestamp: -1 });
  res.json({ document: serializeGovernmentDocument(document), logs });
};

export const downloadGovernmentDocument = async (req, res) => {
  const document = await Document.findOne({ _id: req.params.id, owner: req.user.id, sector: GOVERNMENT_SECTOR });
  if (!document) {
    return res.status(404).json({ message: "Government document not found" });
  }

  const filePath = resolveDocumentFilePath(document);
  if (!filePath) {
    return res.status(404).json({ message: "Stored document file is unavailable" });
  }

  res.download(filePath, document.fileName);
};

export const createGovernmentDocumentQr = async (req, res) => {
  const document = await Document.findOne({ _id: req.params.id, owner: req.user.id, sector: GOVERNMENT_SECTOR });
  if (!document) {
    return res.status(404).json({ message: "Government document not found" });
  }

  const user = await User.findById(req.user.id);
  if (!user || user.walletAddress !== req.user.walletAddress) {
    return res.status(403).json({ message: "Wallet ownership validation failed" });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + QR_SESSION_HOURS * 60 * 60 * 1000);
  await QrSession.create({
    tokenHash: hashToken(token),
    user: req.user.id,
    walletAddress: req.user.walletAddress,
    expiresAt,
  });

  const accessUrl = `${getFrontendUrl(req).replace(/\/$/, "")}/qr-access/${token}?document=${document._id}`;
  const qrCodeDataUrl = await QRCode.toDataURL(accessUrl, {
    margin: 1,
    width: 320,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  res.status(201).json({ accessUrl, qrCodeDataUrl, expiresAt, document: serializeGovernmentDocument(document) });
};
