import apiClient from "./client";

const REPORTS_BASE_PATH = "/reports";

export async function getReports(filters = {}) {
  const response = await apiClient.get(REPORTS_BASE_PATH, {
    params: filters,
  });
  return response.data;
}

export async function getFalseReports(filters = {}) {
  const response = await apiClient.get("/false-reports", {
    params: filters,
  });
  return response.data;
}

export async function getMapReports(filters = {}) {
  const response = await apiClient.get(`${REPORTS_BASE_PATH}/map`, {
    params: filters,
  });
  return response.data;
}

export async function getReport(reportId) {
  const response = await apiClient.get(`${REPORTS_BASE_PATH}/${reportId}`);
  return response.data;
}

export async function createReport(payload) {
  const response = await apiClient.post(REPORTS_BASE_PATH, payload);
  return response.data;
}

export async function updateReportStatus(reportId, status) {
  const response = await apiClient.patch(
    `${REPORTS_BASE_PATH}/${reportId}/status`,
    { status }
  );
  return response.data;
}

export async function updateReport(reportId, payload) {
  const response = await apiClient.patch(
    `${REPORTS_BASE_PATH}/${reportId}`,
    payload
  );
  return response.data;
}

export async function markReportAsFalse(reportId, reason = "") {
  const response = await apiClient.post(
    `${REPORTS_BASE_PATH}/${reportId}/false`,
    { reason }
  );
  return response.data;
}

export async function restoreFalseReport(reportId) {
  const response = await apiClient.post(
    `${REPORTS_BASE_PATH}/${reportId}/restore`
  );
  return response.data;
}

export async function deleteReport(reportId) {
  const response = await apiClient.delete(
    `${REPORTS_BASE_PATH}/${reportId}`
  );
  return response.data;
}