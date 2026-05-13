import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  walletAddress: { type: String, unique: true, required: true, trim: true },
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "issuer", "verifier", "user"], default: "user" },
  registrationDate: { type: Date, default: Date.now },
  isVerified: { type: Boolean, default: false },
  languagePreference: { type: String, default: "en", trim: true },
  sector: { type: String, trim: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  securityQuestions: [
    {
      question: { type: String, required: true, trim: true },
      answerHash: { type: String, required: true },
    },
  ],
});

export default mongoose.model("User", userSchema);
