import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileSearch, ShieldAlert, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import api from "../services/apiService.js";
import { Badge, Button, FileDropzone, Page, Panel, Toast } from "../components/ui.jsx";

const Verify = () => {
  const { t } = useTranslation();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!file) {
      setMessage("Choose a document to verify.");
      return;
    }
    setIsVerifying(true);
    const formData = new FormData();
    formData.append("document", file);

    try {
      const response = await api.post("/documents/verify", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setResult(response.data);
      setMessage("");
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Verification failed");
    } finally {
      setIsVerifying(false);
    }
  };

  const verified = ["Verified", "verified", "valid"].includes(result?.result);

  return (
    <Page className="verify-page narrow-page">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow"><FileSearch size={16} /> Verification terminal</span>
          <h1>{t("verify.title")}</h1>
          <p>{t("verify.subtitle")}</p>
        </div>
      </div>

      <Panel className="form-card verify-panel">
        <form onSubmit={handleVerify} className="upload-form">
          <FileDropzone file={file} onFile={setFile} label="Drop a document to verify" />
          <Button type="submit" loading={isVerifying} icon={FileSearch}>
            {isVerifying ? "Verifying" : t("home.verifyDocument")}
          </Button>
        </form>
        <AnimatePresence>
          {message && <Toast type="error" message={message} />}
        </AnimatePresence>
      </Panel>

      <AnimatePresence>
        {result && (
          <Panel className={`result-card ${verified ? "verified" : "rejected"}`}>
            <motion.div
              className="result-icon"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              {verified ? <ShieldCheck size={34} /> : <ShieldAlert size={34} />}
            </motion.div>
            <div>
              <span className="section-kicker">{t("verify.result")}</span>
              <h3>{result.result}</h3>
              <Badge tone={verified ? "green" : "red"}>{verified ? "Trusted proof found" : "No matching proof"}</Badge>
              {result.document && (
                <p>
                  Registered hash <code>{result.document.documentHash.slice(0, 18)}...</code> matched successfully.
                </p>
              )}
            </div>
          </Panel>
        )}
      </AnimatePresence>
    </Page>
  );
};

export default Verify;
