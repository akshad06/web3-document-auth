import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, FileCheck2, QrCode, ShieldCheck, UploadCloud, UserRoundCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import api from "../services/apiService.js";
import { createQrSession } from "../services/qrService.js";
import { Badge, Button, EmptyState, FileDropzone, Modal, Page, Panel, SkeletonRows, Toast } from "../components/ui.jsx";

const Dashboard = ({ user }) => {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState([]);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [qrSession, setQrSession] = useState(null);
  const [qrMessage, setQrMessage] = useState("");
  const [showQrModal, setShowQrModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isQrLoading, setIsQrLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/documents");
      setDocuments(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDocuments(); }, []);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) {
      setMessage("Please select a file to upload.");
      return;
    }
    setIsUploading(true);
    const formData = new FormData();
    formData.append("document", file);
    formData.append("sector", user?.sector || "general");
    formData.append("description", "Uploaded from dashboard");
    formData.append("metadata", JSON.stringify({ title: file.name, issuer: user?.name || "User" }));

    try {
      await api.post("/documents/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setMessage("Document registered successfully.");
      setShowSuccessModal(true);
      setFile(null);
      fetchDocuments();
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const success = message.toLowerCase().includes("successfully");

  const handleGenerateQr = async () => {
    setIsQrLoading(true);
    setQrMessage("");
    try {
      const response = await createQrSession();
      setQrSession(response);
      setShowQrModal(true);
    } catch (err) {
      setQrMessage(err.response?.data?.message || err.message || "Unable to generate QR code");
    } finally {
      setIsQrLoading(false);
    }
  };

  const handleCopyQrLink = async () => {
    if (!qrSession?.accessUrl) return;
    await navigator.clipboard.writeText(qrSession.accessUrl);
    setQrMessage("Secure QR link copied.");
  };

  return (
    <Page className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow"><ShieldCheck size={16} /> {t("dashboard.secureConsole")}</span>
          <h1>{t("dashboard.title")}</h1>
          <p>{t("dashboard.subtitle")}</p>
        </div>
        <Badge tone="cyan">{documents.length} {t("common.documents")}</Badge>
      </div>

      <div className="grid-row">
        <Panel className="stats-card">
          <div className="panel-heading">
            <UserRoundCheck />
            <div>
              <span className="section-kicker">Account</span>
              <h3>Welcome, {user?.name || "User"}</h3>
            </div>
          </div>
          <div className="profile-lines">
            <p><span>{t("common.wallet")}</span><strong>{user?.walletAddress ? `${user.walletAddress.slice(0, 10)}...${user.walletAddress.slice(-6)}` : "Not linked"}</strong></p>
            <p><span>{t("common.sector")}</span><strong>{user?.sector || "General"}</strong></p>
            <p><span>{t("common.status")}</span><Badge tone="green">{t("common.active")}</Badge></p>
          </div>
          <div className="qr-section">
            <div>
              <span className="section-kicker">Live access QR</span>
              <p>Generate a temporary secure QR link for this wallet's documents.</p>
            </div>
            <Button type="button" onClick={handleGenerateQr} loading={isQrLoading} icon={QrCode} variant="secondary">
              {t("dashboard.generateQr")}
            </Button>
            {qrMessage && <Toast type={qrMessage.includes("copied") ? "success" : "error"} message={qrMessage} />}
          </div>
        </Panel>

        <Panel className="upload-card">
          <div className="panel-heading">
            <UploadCloud />
            <div>
              <span className="section-kicker">New proof</span>
              <h3>{t("dashboard.uploadDocument")}</h3>
            </div>
          </div>
          <form onSubmit={handleUpload} className="upload-form">
            <FileDropzone file={file} onFile={setFile} />
            <Button type="submit" loading={isUploading} icon={FileCheck2}>
              {isUploading ? "Registering" : t("dashboard.registerDocument")}
            </Button>
          </form>
          <AnimatePresence>
            {message && <Toast type={success ? "success" : "error"} message={message} />}
          </AnimatePresence>
        </Panel>
      </div>

      <Panel className="list-card">
        <div className="list-header">
          <div>
            <span className="section-kicker">Registry</span>
            <h3>{t("dashboard.yourDocuments")}</h3>
          </div>
        </div>
        {isLoading ? (
          <SkeletonRows />
        ) : documents.length === 0 ? (
          <EmptyState title={t("dashboard.noDocuments")} text="Upload your first file to create a blockchain-backed verification record." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Status</th><th>Uploaded</th><th>Hash</th></tr>
              </thead>
              <tbody>
                {documents.map((doc, index) => (
                  <motion.tr
                    key={doc._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <td><strong>{doc.fileName}</strong></td>
                    <td><Badge tone={doc.status === "verified" ? "green" : "blue"}>{doc.status}</Badge></td>
                    <td>{new Date(doc.uploadedAt).toLocaleString()}</td>
                    <td><code>{doc.documentHash.slice(0, 14)}...</code></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <AnimatePresence>
        <Modal
          open={showSuccessModal}
          title="Document Registered"
          text="The file hash was saved and anchored through your configured smart contract."
          onClose={() => setShowSuccessModal(false)}
        />
      </AnimatePresence>
      <AnimatePresence>
        {showQrModal && qrSession && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="modal-panel qr-modal-panel"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
            >
              <button className="modal-close" onClick={() => setShowQrModal(false)} aria-label="Close QR modal">X</button>
              <span className="section-kicker">Secure wallet QR</span>
              <h3>Scan to access documents</h3>
              <div className="qr-code-frame">
                <img src={qrSession.qrCodeDataUrl} alt="Secure QR code for document access" />
              </div>
              <p>Expires {new Date(qrSession.expiresAt).toLocaleString()}</p>
              <code className="qr-link">{qrSession.accessUrl}</code>
              <div className="forgot-actions">
                <Button type="button" onClick={handleCopyQrLink} icon={Copy} variant="secondary">Copy Link</Button>
                <Button type="button" onClick={() => setShowQrModal(false)} variant="ghost">Close</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
};

export default Dashboard;
