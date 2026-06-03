import API, { getFileUrl } from "../../utils/api";

export const fetchHomeContentApi = async () => {
  const res = await API.get("/home");
  const d = res.data.data || {};

  if (d.slider?.slides) {
    d.slider.slides = d.slider.slides.map((s) => ({
      ...s,
      backgroundImage: s.backgroundImage ? getFileUrl(s.backgroundImage) : "",
    }));
  }

  return d;
};

export const saveSectionApi = async (section, payload) => {
  const res = await API.put(`/home/${section}`, payload);
  return { section, data: res.data.data };
};

export const uploadHomeImageApi = async (file) => {
  const fd = new FormData();
  fd.append("image", file);
  const res = await API.post("/home/upload/image", fd);
  return res.data.url;
};
