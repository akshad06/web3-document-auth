import api, { getApiBaseUrl } from "./apiService.js";

export const getGovernmentDocuments = async (params = {}) => {
  const response = await api.get("/government-documents", { params });
  return response.data;
};

export const uploadGovernmentDocument = async (formData) => {
  const response = await api.post("/government-documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const verifyGovernmentDocument = async (formData) => {
  const response = await api.post("/government-documents/verify", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const createGovernmentDocumentQr = async (id) => {
  const response = await api.post(`/government-documents/${id}/qr`);
  return response.data;
};

export const getGovernmentDocumentHistory = async (id) => {
  const response = await api.get(`/government-documents/${id}/history`);
  return response.data;
};

export const getGovernmentDocumentDownloadUrl = (id) => {
  return `${getApiBaseUrl()}/government-documents/${id}/download`;
};

export const fetchGovernmentDocumentFile = async (id) => {
  const response = await api.get(`/government-documents/${id}/download`, { responseType: "blob" });
  return response.data;
};
