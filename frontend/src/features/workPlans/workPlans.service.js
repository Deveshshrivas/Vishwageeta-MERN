import API from "../../utils/api";
import { buildPaginationParams } from "../../utils/pagination";

export const fetchWorkPlansApi = async ({
  page = 1,
  limit = 100,
  search = "",
  admin = false,
} = {}) => {
  const params = buildPaginationParams(page, limit, search);
  const url = admin ? "/work-plans/admin/all" : "/work-plans";
  const res = await API.get(url, { params });
  return res.data; // { items, total }
};

export const createWorkPlanApi = async (formData) => {
  const res = await API.post("/work-plans/admin", formData);
  return res.data.workPlan;
};

export const updateWorkPlanApi = async ({ id, formData }) => {
  const res = await API.put(`/work-plans/admin/${id}`, formData);
  return res.data.workPlan;
};

export const deleteWorkPlanApi = async (id) => {
  await API.delete(`/work-plans/admin/${id}`);
  return id;
};
