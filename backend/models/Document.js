import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  documentHash: { type: String, unique: true, required: true, trim: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  sector: { type: String, trim: true },
  description: { type: String, trim: true },
  metadata: {
    title: String,
    issuer: String,
    issueDate: Date,
    expiryDate: Date,
    category: String,
  },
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
