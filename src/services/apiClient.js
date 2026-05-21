// ============================================================
// services/apiClient.js
// API client chung cho toàn bộ frontend.
// Tự gắn Authorization Bearer token, xử lý lỗi chuẩn.
// ============================================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function parseBackendError(response) {
  try {
    const text = await response.text();
    if (!text) {
      return `Lỗi ${response.status}: ${response.statusText}`;
    }
    const data = JSON.parse(text);
    return data.message || data.error || data.detail || `Lỗi ${response.status}: ${response.statusText}`;
  } catch {
    return `Lỗi ${response.status}: ${response.statusText}`;
  }
}

async function request(method, path, body = null) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, options);

  if (response.status === 204) return null;

  if (!response.ok) {
    const errMsg = await parseBackendError(response);
    throw new Error(errMsg);
  }

  const resText = await response.text();
  return resText ? JSON.parse(resText) : null;
}

const apiClient = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  patch: (path, body) => request("PATCH", path, body),
  put: (path, body) => request("PUT", path, body),
  delete: (path) => request("DELETE", path),
};

export default apiClient;
