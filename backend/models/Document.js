import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  documentHash: { type: String, unique: true, required: true, trim: true },
  fileName: { type: String, required: true },
  storedFileName: { type: String },
  filePath: { type: String },
  mimeType: { type: String },
  fileSize: { type: Number, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  sector: { type: String, trim: true },
  description: { type: String, trim: true },
  metadata: {
    title: String,
    holderName: String,
    issuer: String,
    issueDate: Date,
    expiryDate: Date,
    category: String,
  },
  aiAnalysis: {
    result: {
      type: String,
      enum: ["Real/Original", "AI-Generated", "Edited or Manipulated", "Fake or Forged", "Digitally Tampered"],
    },
    confidence: Number,
    riskLevel: { type: String, enum: ["low", "medium", "high"], default: "low" },
    summary: String,
    checks: [{
      name: String,
      status: String,
      detail: String,
    }],
    fraudAlerts: [String],
    analyzedAt: Date,
  },
  fraudLogs: [{
    event: String,
    severity: { type: String, enum: ["low", "medium", "high"], default: "low" },
    detail: String,
    timestamp: { type: Date, default: Date.now },
  }],
  blockchainData: {
    transactionHash: String,
    blockNumber: Number,
    smartContractAddress: String,
    timestamp: Date,
  },
  status: { type: String, enum: ["registered", "verified", "tampered", "revoked"], default: "registered" },
  uploadedAt: { type: Date, default: Date.now },
  lastVerifiedAt: { type: Date },
  verificationCount: { type: Number, default: 0 },
});

export default mongoose.model("Document", documentSchema);
