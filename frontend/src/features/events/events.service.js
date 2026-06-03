import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchEventsApi = async ({
  page = 1,
  limit = 10,
  search = "",
  state_id,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  if (state_id) params.state_id = state_id;
  const res = await API.get("/events", { params });
  return res.data; // { items, total }
};

export const fetchHomeEventsApi = async () => {
  const res = await API.get("/events", { params: { page: 1, limit: 4 } });
  return res.data.items || [];
};

export const createEventApi = async (formData) => {
  const res = await API.post("/events", formData);
  return res.data.event;
};

export const updateEventApi = async ({ id, formData }) => {
  const res = await API.put(`/events/${id}`, formData);
  return res.data.event;
};

export const deleteEventApi = async (id) => {
  await API.delete(`/events/${id}`);
  return id;
};

export const fetchGeoRegionsApi = async () => {
  const res = await API.get("/geo/regions", { params: { include: "states" } });
  return res.data; // [{ id, name, states: [{ id, name }] }]
};
