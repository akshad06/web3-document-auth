import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import morgan from "morgan";
import "express-async-errors";
import connectDatabase from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import governmentDocumentRoutes from "./routes/governmentDocumentRoutes.js";
import qrRoutes from "./routes/qrRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/government-documents", governmentDocumentRoutes);
app.use("/api/qr", qrRoutes);

app.get("/", (req, res) => res.json({ status: "ok", service: "web3-document-auth-backend" }));

app.use(errorHandler);

const start = async () => {
  await connectDatabase(process.env.MONGO_URI);
  app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
};

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
