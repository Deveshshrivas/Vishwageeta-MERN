import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchGitaClassesApi = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const res = await API.get("/gita-classes", {
    params: buildPaginationParams(page, limit, search),
  });
  // backend returns { classes, count } — normalise to { items, total }
  return { items: res.data.classes || [], total: res.data.count || 0 };
};

export const createGitaClassApi = async ({ formData }) => {
  const res = await API.post("/gita-classes", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.gitaClass;
};

export const updateGitaClassApi = async ({ id, formData }) => {
  const res = await API.put(`/gita-classes/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.gitaClass;
};

export const deleteGitaClassApi = async (id) => {
  await API.delete(`/gita-classes/${id}`);
  return id;
};
