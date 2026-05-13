import api from "./apiService.js";

export const createQrSession = async () => {
  const response = await api.post("/qr/sessions");
  return response.data;
};

export const getQrDocuments = async (token) => {
  const response = await api.get(`/qr/access/${token}/documents`);
  return response.data;
};
