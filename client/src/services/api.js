import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 60000,
});

export const getHealth = async () => {
  const { data } = await api.get("/health");
  return data;
};

export const getProfile = async () => {
  const { data } = await api.get("/resume/profile");
  return data;
};

export const saveSettings = async (payload) => {
  const { data } = await api.put("/resume/settings", payload);
  return data;
};

export const uploadResume = async ({ file, targetRole = "", jobDescription = "" }) => {
  const formData = new FormData();
  formData.append("resume", file);
  if (targetRole) formData.append("targetRole", targetRole);
  if (jobDescription) formData.append("jobDescription", jobDescription);

  const { data } = await api.post("/resume/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const boostResume = async (payload = {}) => {
  const { data } = await api.post("/resume/boost", payload);
  return data;
};

export const getBoostedDownloadUrl = (filename) => {
  if (!filename) return "";
  const base = import.meta.env.VITE_API_URL || "/api";
  return `${base}/resume/download/${encodeURIComponent(filename)}`;
};

export const fetchJobs = async (params = {}) => {
  const { data } = await api.get("/jobs", { params });
  return data;
};

export const getApplyLogs = async () => {
  const { data } = await api.get("/apply/logs");
  return data;
};

export const applyToJob = async (job, boostBeforeApply = true) => {
  const { data } = await api.post("/apply", { job, boostBeforeApply });
  return data;
};

export const batchApplyJobs = async (jobs, boostBeforeApply = true) => {
  const { data } = await api.post("/apply/batch", { jobs, boostBeforeApply });
  return data;
};

export const updateApplicationStatus = async (id, payload) => {
  const { data } = await api.patch(`/apply/${id}`, payload);
  return data;
};

export const deleteApplication = async (id) => {
  const { data } = await api.delete(`/apply/${id}`);
  return data;
};

export default api;