import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchExecutiveApi = async ({
  page = 1,
  limit = 100,
  search = "",
  admin = false,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  const url = admin ? "/executive-members/all" : "/executive-members";
  const res = await API.get(url, { params });
  return res.data; // { items, total }
};

export const createExecutiveApi = async (formData) => {
  const res = await API.post("/executive-members", formData);
  return res.data.member;
};

export const updateExecutiveApi = async ({ id, formData }) => {
  const res = await API.put(`/executive-members/${id}`, formData);
  return res.data.member;
};

export const deleteExecutiveApi = async (id) => {
  await API.delete(`/executive-members/${id}`);
  return id;
};
