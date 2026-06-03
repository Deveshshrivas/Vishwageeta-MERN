import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchBooksApi = async ({
  page = 1,
  limit = 10,
  search = "",
  category = "",
  admin = false,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  if (category) params.category = category;
  const url = admin ? "/books/admin" : "/books";
  const res = await API.get(url, { params });
  return res.data; // { items, total }
};

export const fetchBookBySlugApi = async (slug) => {
  const res = await API.get(`/books/${slug}`);
  return res.data.item; // { id, slug, title, author, category, pagesDir, pageCount, isFree, ... }
};

export const createBookApi = async (formData) => {
  const res = await API.post("/books/admin", formData);
  return res.data.item;
};

export const updateBookApi = async ({ slug, formData }) => {
  const res = await API.put(`/books/admin/${slug}`, formData);
  return res.data.item;
};

export const toggleBookApi = async (slug) => {
  const res = await API.patch(`/books/admin/${slug}/toggle`);
  return res.data.item;
};

export const deleteBookApi = async (slug) => {
  await API.delete(`/books/admin/${slug}`);
  return slug;
};
