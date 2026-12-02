import axios from "axios";

export const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3002";

export const DASHBOARD_URL =
  process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export function getErrorMessage(error) {
  if (!error?.response) {
    return `Cannot reach the API at ${API_BASE_URL}. Make sure the backend is running (npm run backend).`;
  }

  return (
    error.response.data?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

export function openDashboardWithToken(token) {
  window.location.assign(
    `${DASHBOARD_URL}/?token=${encodeURIComponent(token)}`
  );
}

export default api;
