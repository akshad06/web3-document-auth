import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Copy, Download, Eye, FileCheck2, Landmark, QrCode, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  createGovernmentDocumentQr,
  fetchGovernmentDocumentFile,
  getGovernmentDocuments,
  uploadGovernmentDocument,
} from "../services/governmentDocumentService.js";
import { Badge, Button, EmptyState, FileDropzone, Page, Panel, SkeletonRows, Toast } from "../components/ui.jsx";

const DOCUMENT_TYPES = [
  "Aadhaar Card",
  "PAN Card",
  "Passport",
  "Driving License",
  "Voter ID",
  "Birth Certificate",
  "Income Certificate",
  "Educational Certificates",
  "Property Documents",
  "Other government-issued records",
];

const GOVERNMENT_ACCEPT = "application/pdf,image/png,image/jpeg,.pdf,.png,.jpg,.jpeg";

const aiTone = (riskLevel) => {
  if (riskLevel === "high") return "red";
  if (riskLevel === "medium") return "blue";
  return "green";
};

const GovernmentDocuments = ({ user }) => {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState([]);
  const [file, setFile] = useState(null);
  const [filters, setFilters] = useState({ search: "", type: "all" });
  const [form, setForm] = useState({
    documentName: "",
    documentType: "Aadhaar Card",
    holderName: user?.name || "",
    authority: "Government Authority",
    referenceId: "",
    issueDate: "",
    expiryDate: "",
  });
  const [message, setMessage] = useState("");
  const [qrSession, setQrSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isQrLoading, setIsQrLoading] = useState("");
  const [fileActionId, setFileActionId] = useState("");

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const response = await getGovernmentDocuments(filters);
      setDocuments(response);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Unable to load government documents");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [filters.search, filters.type]);

  const stats = useMemo(() => ({ total: documents.length }), [documents]);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) {
      setMessage("Select an official document file first.");
      return;
    }
    setIsUploading(true);
    const formData = new FormData();
    formData.append("document", file);
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));

    try {
      const response = await uploadGovernmentDocument(formData);
      setMessage(`Government document stored with AI result: ${response.aiAnalysis?.result || "Analyzed"}.`);
      setFile(null);
      setForm((current) => ({ ...current, documentName: "", referenceId: "", issueDate: "", expiryDate: "" }));
      fetchDocuments();
    } catch (err) {
      const duplicateResult = err.response?.data?.aiAnalysis?.result;
      setMessage(err.response?.data?.message || duplicateResult || err.message || "Government document upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const openBlob = (blob, fileName, mode) => {
    const url = URL.createObjectURL(blob);
    if (mode === "download") {
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  const handleFileAction = async (doc, mode) => {
    setFileActionId(`${mode}-${doc.id}`);
    try {
      const blob = await fetchGovernmentDocumentFile(doc.id);
      openBlob(blob, doc.fileName || doc.documentName, mode);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Unable to access document file");
    } finally {
      setFileActionId("");
    }
  };

  const handleQr = async (id) => {
    setIsQrLoading(id);
    try {
      const response = await createGovernmentDocumentQr(id);
      setQrSession(response);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "QR generation failed");
    } finally {
      setIsQrLoading("");
    }
  };

  const handleCopyQr = async () => {
    if (!qrSession?.accessUrl) return;
    await navigator.clipboard.writeText(qrSession.accessUrl);
    setMessage("Government document QR link copied.");
  };

  const success = /stored|copied|success/i.test(message);

  return (
    <Page className="government-page">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow"><Landmark size={16} /> {t("government.eyebrow")}</span>
          <h1>{t("government.title")}</h1>
          <p>{t("government.subtitle")}</p>
        </div>
        <Badge tone="cyan">{stats.total} records</Badge>
      </div>

      <div className="government-stats government-stats-single">
        <Panel>
          <span className="section-kicker">Total Documents</span>
          <h3>{stats.total}</h3>
          <p>Blockchain-secured government records stored in this vault.</p>
        </Panel>
      </div>

      <Panel className="upload-card">
        <div className="panel-heading">
          <Landmark />
          <div>
            <span className="section-kicker">Secure upload</span>
            <h3>{t("government.uploadTitle")}</h3>
          </div>
        </div>
        <form className="upload-form" onSubmit={handleUpload}>
          <div className="form-grid">
            <label>
              Document Name
              <input value={form.documentName} onChange={(event) => setForm({ ...form, documentName: event.target.value })} placeholder="Aadhaar scan, passport copy..." required />
            </label>
            <label>
              {t("government.documentType")}
              <select value={form.documentType} onChange={(event) => setForm({ ...form, documentType: event.target.value })}>
                {DOCUMENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label>
              {t("government.holderName")}
              <input value={form.holderName} onChange={(event) => setForm({ ...form, holderName: event.target.value })} required />
            </label>
            <label>
              {t("government.issuingAuthority")}
              <input value={form.authority} onChange={(event) => setForm({ ...form, authority: event.target.value })} required />
            </label>
          </div>
          <div className="form-grid">
            <label>
              {t("government.referenceId")}
              <input value={form.referenceId} onChange={(event) => setForm({ ...form, referenceId: event.target.value })} placeholder="Optional document number" />
            </label>
            <label>
              {t("government.issueDate")}
              <input type="date" value={form.issueDate} onChange={(event) => setForm({ ...form, issueDate: event.target.value })} />
            </label>
          </div>
          <label>
            {t("government.expiryDate")}
            <input type="date" value={form.expiryDate} onChange={(event) => setForm({ ...form, expiryDate: event.target.value })} />
          </label>
          <FileDropzone
            file={file}
            onFile={setFile}
            label="Drop official government document here"
            accept={GOVERNMENT_ACCEPT}
            helperText="PDF, JPG, JPEG and PNG supported"
          />
          <Button type="submit" loading={isUploading} icon={FileCheck2}>
            {isUploading ? "Analyzing and storing" : "Upload and Analyze Document"}
          </Button>
        </form>
      </Panel>

      <Panel className="list-card government-registry-panel">
        <div className="list-header government-toolbar">
          <div>
            <span className="section-kicker">Registry</span>
            <h3>{t("government.registry")}</h3>
          </div>
          <div className="government-filters government-filters-simple">
            <label className="search-control">
              <Search size={17} />
              <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search document name" />
            </label>
            <select value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })}>
              <option value="all">All document types</option>
              {DOCUMENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>
        </div>

        {isLoading ? (
          <SkeletonRows rows={5} />
        ) : documents.length === 0 ? (
          <EmptyState icon={Landmark} title="No government documents found" text="Upload an official document to create an immutable AI-analyzed record." />
        ) : (
          <div className="table-wrap">
            <table className="government-table">
              <thead>
                <tr>
                  <th>Document Name</th>
                  <th>Document Type</th>
                  <th>Holder Name</th>
                  <th>Upload Date</th>
                  <th>Blockchain Hash</th>
                  <th>AI Detection Result</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc, index) => (
                  <motion.tr key={doc.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
                    <td><strong>{doc.documentName}</strong></td>
                    <td>{doc.documentType}</td>
                    <td>{doc.holderName}</td>
                    <td>{new Date(doc.uploadedAt).toLocaleString()}</td>
                    <td><code>{doc.documentHash.slice(0, 14)}...</code></td>
                    <td>
                      <div className="ai-result-cell">
                        <Badge tone={aiTone(doc.aiAnalysis?.riskLevel)}>{doc.aiAnalysis?.result || "Analyzed"}</Badge>
                        <small>{doc.aiAnalysis?.confidence || 0}% confidence</small>
                        {doc.fraudSignals?.suspicious && <span><AlertTriangle size={14} /> Fraud alert</span>}
                      </div>
                    </td>
                    <td>
                      <div className="government-actions table-actions">
                        <Button type="button" variant="ghost" icon={Eye} loading={fileActionId === `view-${doc.id}`} onClick={() => handleFileAction(doc, "view")}>View</Button>
                        <Button type="button" variant="ghost" icon={Download} loading={fileActionId === `download-${doc.id}`} onClick={() => handleFileAction(doc, "download")}>Download</Button>
                        <Button type="button" variant="secondary" icon={QrCode} loading={isQrLoading === doc.id} onClick={() => handleQr(doc.id)}>QR Code</Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <AnimatePresence>
        {qrSession && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-panel qr-modal-panel" initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.96 }}>
              <button className="modal-close" onClick={() => setQrSession(null)} aria-label="Close government QR modal">X</button>
              <span className="section-kicker">Government document QR</span>
              <h3>{qrSession.document?.documentName}</h3>
              <div className="qr-code-frame">
                <img src={qrSession.qrCodeDataUrl} alt="Government document verification QR code" />
              </div>
              <p>Expires {new Date(qrSession.expiresAt).toLocaleString()}</p>
              <code className="qr-link">{qrSession.accessUrl}</code>
              <div className="forgot-actions">
                <Button type="button" onClick={handleCopyQr} icon={Copy} variant="secondary">Copy Link</Button>
                <Button type="button" onClick={() => setQrSession(null)} variant="ghost">Close</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {message && <Toast type={success ? "success" : "error"} message={message} />}
    </Page>
  );
};

export default GovernmentDocuments;
