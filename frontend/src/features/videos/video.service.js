import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchVideosApi = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const res = await API.get("/videos", {
    params: buildPaginationParams(page, limit, search),
  });
  return res.data; // { items, total }
};

export const createVideoApi = async ({ title, videoUrl, thumbFile }) => {
  const fd = new FormData();
  fd.append("title", title);
  fd.append("videoUrl", videoUrl);
  if (thumbFile) fd.append("thumbnail", thumbFile);
  const res = await API.post("/videos", fd);
  return res.data.video;
};

export const updateVideoApi = async ({ id, title, videoUrl, thumbFile }) => {
  const fd = new FormData();
  fd.append("title", title);
  fd.append("videoUrl", videoUrl);
  if (thumbFile) fd.append("thumbnail", thumbFile);
  const res = await API.put(`/videos/${id}`, fd);
  return res.data.video;
};

export const deleteVideoApi = async (id) => {
  await API.delete(`/videos/${id}`);
  return id;
};
