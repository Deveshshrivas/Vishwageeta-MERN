import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchWorkPlansApi,
  createWorkPlanApi,
  updateWorkPlanApi,
  deleteWorkPlanApi,
} from "./workPlans.service";

export const fetchWorkPlanItems = createAsyncThunk(
  "workPlans/fetchWorkPlanItems",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchWorkPlansApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createWorkPlanItem = createAsyncThunk(
  "workPlans/createWorkPlanItem",
  async (formData, { rejectWithValue }) => {
    try {
      return await createWorkPlanApi(formData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateWorkPlanItem = createAsyncThunk(
  "workPlans/updateWorkPlanItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateWorkPlanApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteWorkPlanItem = createAsyncThunk(
  "workPlans/deleteWorkPlanItem",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteWorkPlanApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const workPlansSlice = createSlice({
  name: "workPlans",
  initialState: {
    items: [],
    total: 0,
    status: "idle",
    saving: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkPlanItems.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchWorkPlanItems.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchWorkPlanItems.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createWorkPlanItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(createWorkPlanItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createWorkPlanItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateWorkPlanItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateWorkPlanItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateWorkPlanItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteWorkPlanItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteWorkPlanItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteWorkPlanItem.rejected, (state) => {
        state.saving = false;
      });
  },
});

export default workPlansSlice.reducer;
