import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchUsersApi = async ({ page = 1, limit = 10, search = "", role = "" } = {}) => {
  const params = buildPaginationParams(page, limit, search);
  if (role) params.role = role;
  const res = await API.get("/users", { params });
  return res.data; // { items, total }
};

export const createUserApi = async (payload) => {
  const res = await API.post("/users", payload);
  return res.data.item;
};

export const updateUserApi = async ({ id, ...payload }) => {
  const res = await API.put(`/users/${id}`, payload);
  return res.data.item;
};

export const toggleUserStatusApi = async (id) => {
  const res = await API.patch(`/users/${id}/toggle-status`);
  return res.data.item;
};

export const deleteUserApi = async (id) => {
  await API.delete(`/users/${id}`);
  return id;
};
