import API from "../../utils/api";

export const fetchSiteSettingsApi = async () => {
  const res = await API.get("/site-settings");
  return res.data.data;
};

export const updateSiteSettingsApi = async (data) => {
  const res = await API.put("/site-settings", data);
  return res.data.data;
};
