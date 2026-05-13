import api from "./apiService.js";

const persistUserSession = (data) => {
  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("languagePreference", data.user?.languagePreference || "en");
  }
};

export const register = async (formData) => {
  const response = await api.post("/auth/register", formData);
  persistUserSession(response.data);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  persistUserSession(response.data);
  return response.data;
};

export const requestPasswordResetQuestions = async (email) => {
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
};

export const resetPasswordWithSecurityQuestions = async ({ email, answers, password }) => {
  const response = await api.post("/auth/reset-password", { email, answers, password });
  return response.data;
};

export const updateLanguagePreference = async (languagePreference) => {
  const response = await api.patch("/auth/profile/language", { languagePreference });
  if (response.data.user) {
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const updateProfileSettings = async (formData) => {
  const response = await api.patch("/auth/profile/settings", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  if (response.data.user) {
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const getSecurityOverview = async () => {
  const response = await api.get("/auth/security");
  return response.data;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const response = await api.patch("/auth/security/password", { currentPassword, newPassword });
  return response.data;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getCurrentUser = () => {
  const stored = localStorage.getItem("user");
  return stored ? JSON.parse(stored) : null;
};
