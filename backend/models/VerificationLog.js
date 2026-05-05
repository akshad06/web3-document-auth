import mongoose from "mongoose";

const verificationLogSchema = new mongoose.Schema({
  documentHash: { type: String, required: true, trim: true },
  verifier: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  result: { type: String, enum: ["valid", "tampered", "not_found"], required: true },
  uploadedFileHash: { type: String, required: true, trim: true },
  timestamp: { type: Date, default: Date.now },
  ipAddress: { type: String },
  userAgent: { type: String },
});

export default mongoose.model("VerificationLog", verificationLogSchema);
