import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchDonationsApi = async ({
  page = 1, limit = 10, search = "", paymentStatus = "", showDeleted = false,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  if (paymentStatus) params.paymentStatus = paymentStatus;
  if (showDeleted) params.showDeleted = "true";
  const res = await API.get("/donations", { params });
  return res.data;
};

export const fetchDonationStatsApi = async () => {
  const res = await API.get("/donations/stats");
  return res.data.stats;
};

export const archiveDonationApi = async (id) => {
  await API.delete(`/donations/${id}`);
  return id;
};

export const restoreDonationApi = async (id) => {
  await API.post(`/donations/${id}/restore`);
  return id;
};

export const createDonationOrderApi = async (payload) => {
  const res = await API.post("/payment/create-order", payload, { withCredentials: true });
  return res.data;
};

export const checkDonationStatusApi = async (ref) => {
  const res = await API.get(`/payment/status/${ref}`);
  return res.data;
};
