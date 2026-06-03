import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchNewsApi = async ({
  page = 1,
  limit = 10,
  search = "",
  published,
  category,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  if (published !== undefined) params.published = published;
  if (category) params.category = category;
  const res = await API.get("/news", { params });
  return res.data; // { items, total }
};

export const fetchNewsByIdApi = async (id) => {
  const res = await API.get(`/news/${id}`);
  return res.data.item;
};

export const createNewsApi = async (formData) => {
  const res = await API.post("/news", formData);
  return res.data.news;
};

export const updateNewsApi = async ({ id, formData }) => {
  const res = await API.put(`/news/${id}`, formData);
  return res.data.news;
};

export const deleteNewsApi = async (id) => {
  await API.delete(`/news/${id}`);
  return id;
};
