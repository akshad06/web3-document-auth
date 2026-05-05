import { useState } from "react";
import api from "../services/apiService.js";

const Verify = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage("Choose a document to verify.");
      return;
    }
    const formData = new FormData();
    formData.append("document", file);

    try {
      const response = await api.post("/documents/verify", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setResult(response.data);
      setMessage("");
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Verification failed");
    }
  };

  return (
    <section className="page verify-page">
      <div className="card form-card">
        <h2>Verify Document</h2>
        <form onSubmit={handleVerify}>
          <input type="file" accept="application/pdf, image/*, .doc,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <button type="submit">Verify</button>
        </form>
        {message && <p className="error">{message}</p>}
      </div>
      {result && (
        <div className="card result-card">
          <h3>Verification Result</h3>
          <p>Status: <strong>{result.result}</strong></p>
          {result.document && <p>Registered document found with hash {result.document.documentHash.slice(0, 16)}...</p>}
        </div>
      )}
    </section>
  );
};

export default Verify;
