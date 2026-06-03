import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchTeamApi = async ({
  page = 1,
  limit = 10,
  search = "",
  state_id,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  if (state_id) params.state_id = state_id;
  const res = await API.get("/team", { params });
  return res.data; // { items, total }
};

export const createTeamMemberApi = async (data) => {
  const res = await API.post("/team", data);
  return res.data.member;
};

export const updateTeamMemberApi = async ({ id, data }) => {
  const res = await API.put(`/team/${id}`, data);
  return res.data.member;
};

export const deleteTeamMemberApi = async (id) => {
  await API.delete(`/team/${id}`);
  return id;
};
