import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchAkshayNidhiPaymentsApi = async ({
  page = 1, limit = 10, search = "", status = "", showDeleted = false,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  if (status) params.status = status;
  if (showDeleted) params.showDeleted = "true";
  const res = await API.get("/akshay-nidhi/payments", { params });
  return res.data;
};

export const fetchAkshayNidhiStatsApi = async () => {
  const res = await API.get("/akshay-nidhi/payments/stats");
  return res.data.stats;
};

export const archiveAkshayNidhiPaymentApi = async (id) => {
  await API.delete(`/akshay-nidhi/payments/${id}`);
  return id;
};

export const restoreAkshayNidhiPaymentApi = async (id) => {
  await API.post(`/akshay-nidhi/payments/${id}/restore`);
  return id;
};

export const createAkshayNidhiOrderApi = async (payload) => {
  const res = await API.post("/akshay-nidhi/create-order", payload, { withCredentials: true });
  return res.data;
};

export const checkAkshayNidhiStatusApi = async (ref) => {
  const res = await API.get(`/akshay-nidhi/status/${ref}`);
  return res.data;
};
