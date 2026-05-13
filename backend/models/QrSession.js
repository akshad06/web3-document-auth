import mongoose from "mongoose";

const qrSessionSchema = new mongoose.Schema({
  tokenHash: { type: String, unique: true, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  walletAddress: { type: String, required: true, trim: true },
  expiresAt: { type: Date, required: true },
  revokedAt: { type: Date },
  lastAccessedAt: { type: Date },
}, { timestamps: true });

qrSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("QrSession", qrSessionSchema);
