import { useState, useEffect } from "react";
import api from "../services/apiService.js";

const Dashboard = ({ user }) => {
  const [documents, setDocuments] = useState([]);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const fetchDocuments = async () => {
    const response = await api.get("/documents");
    setDocuments(response.data);
  };

  useEffect(() => { fetchDocuments().catch(console.error); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage("Please select a file to upload.");
      return;
    }
    const formData = new FormData();
    formData.append("document", file);
    formData.append("sector", user?.sector || "general");
    formData.append("description", "Uploaded from dashboard");
    formData.append("metadata", JSON.stringify({ title: file.name, issuer: user?.name || "User" }));

    try {
      await api.post("/documents/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setMessage("Document registered successfully.");
      setFile(null);
      fetchDocuments();
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "Upload failed");
    }
  };

  return (
    <section className="page dashboard-page">
      <div className="grid-row">
        <div className="card stats-card">
          <h3>Welcome, {user?.name}</h3>
          <p>Wallet: {user?.walletAddress}</p>
          <p>Sector: {user?.sector || "General"}</p>
        </div>
        <div className="card upload-card">
          <h3>Upload Document</h3>
          <form onSubmit={handleUpload}>
            <input type="file" accept="application/pdf, image/*, .doc,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <button type="submit">Register Document</button>
          </form>
          {message && <p className="info">{message}</p>}
        </div>
      </div>
      <div className="card list-card">
        <h3>Your Documents</h3>
        {documents.length === 0 ? (
          <p>No registered documents yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Name</th><th>Status</th><th>Uploaded</th><th>Hash</th></tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc._id}>
                  <td>{doc.fileName}</td>
                  <td>{doc.status}</td>
                  <td>{new Date(doc.uploadedAt).toLocaleString()}</td>
                  <td>{doc.documentHash.slice(0, 12)}...</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};

export default Dashboard;
