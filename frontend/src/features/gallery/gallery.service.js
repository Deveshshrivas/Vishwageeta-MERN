import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchGalleryApi = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const res = await API.get("/gallery", {
    params: buildPaginationParams(page, limit, search),
  });
  return res.data; // { items, total }
};

export const createGalleryApi = async ({ title, imageFile }) => {
  const fd = new FormData();
  fd.append("title", title);
  fd.append("image", imageFile);
  const res = await API.post("/gallery", fd);
  return res.data.image;
};

export const updateGalleryApi = async ({ id, title, imageFile }) => {
  const fd = new FormData();
  fd.append("title", title);
  if (imageFile) fd.append("image", imageFile);
  const res = await API.put(`/gallery/${id}`, fd);
  return res.data.image;
};

export const deleteGalleryApi = async (id) => {
  await API.delete(`/gallery/${id}`);
  return id;
};
