import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Download, Eye, FileText, ShieldAlert, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge, Button, EmptyState, Page, Panel, SkeletonRows, Toast } from "../components/ui.jsx";
import { getQrDocuments } from "../services/qrService.js";

const QrAccess = () => {
  const { t } = useTranslation();
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const focusedDocumentId = searchParams.get("document");
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDocuments = async () => {
      setIsLoading(true);
      try {
        const response = await getQrDocuments(token);
        setPayload(response);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Unable to open QR document access");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocuments();
  }, [token]);

  return (
    <Page className="qr-access-page">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow"><ShieldCheck size={16} /> Secure QR document access</span>
          <h1>{t("qr.title")}</h1>
          <p>{t("qr.subtitle")}</p>
        </div>
      </div>

      {isLoading ? (
        <Panel className="list-card"><SkeletonRows rows={5} /></Panel>
      ) : error ? (
        <Panel className="list-card">
          <EmptyState icon={ShieldAlert} title="QR access unavailable" text={error} />
        </Panel>
      ) : (
        <>
          <Panel className="qr-owner-card">
            <div>
              <span className="section-kicker">{t("qr.owner")}</span>
              <h3>{payload.ownerName}</h3>
              <p><code>{payload.walletAddress}</code></p>
            </div>
            <Badge tone="cyan">{t("qr.expires")} {new Date(payload.expiresAt).toLocaleString()}</Badge>
          </Panel>

          <Panel className="list-card">
            <div className="list-header">
              <div>
                <span className="section-kicker">Documents</span>
                <h3>{payload.documents.length} accessible files</h3>
              </div>
            </div>
            {(focusedDocumentId ? payload.documents.filter((doc) => doc.id === focusedDocumentId) : payload.documents).length === 0 ? (
              <EmptyState icon={FileText} title="No documents found" text="This wallet does not have uploaded documents available through this QR session." />
            ) : (
              <div className="qr-document-list">
                {(focusedDocumentId ? payload.documents.filter((doc) => doc.id === focusedDocumentId) : payload.documents).map((doc) => (
                  <div className="qr-document-card" key={doc.id}>
                    <div>
                      <FileText size={22} />
                      <div>
                        <h3>{doc.fileName}</h3>
                        <p>
                          Uploaded {new Date(doc.uploadedAt).toLocaleString()} - <code>{doc.documentHash.slice(0, 16)}...</code>
                        </p>
                      </div>
                    </div>
                    <div className="qr-document-actions">
                      <Badge tone={doc.status === "verified" ? "green" : "blue"}>{doc.status}</Badge>
                      <a href={doc.downloadUrl} target="_blank" rel="noreferrer">
                        <Button type="button" variant="ghost" icon={Eye}>{t("common.view")}</Button>
                      </a>
                      <a href={doc.downloadUrl}>
                        <Button type="button" variant="secondary" icon={Download}>{t("common.download")}</Button>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </>
      )}
      {error && <Toast type="error" message={error} />}
    </Page>
  );
};

export default QrAccess;
