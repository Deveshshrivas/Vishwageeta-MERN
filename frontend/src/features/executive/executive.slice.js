import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchExecutiveApi,
  createExecutiveApi,
  updateExecutiveApi,
  deleteExecutiveApi,
} from "./executive.service";

export const fetchExecutiveItems = createAsyncThunk(
  "executive/fetchExecutiveItems",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchExecutiveApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createExecutiveItem = createAsyncThunk(
  "executive/createExecutiveItem",
  async (formData, { rejectWithValue }) => {
    try {
      return await createExecutiveApi(formData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateExecutiveItem = createAsyncThunk(
  "executive/updateExecutiveItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateExecutiveApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteExecutiveItem = createAsyncThunk(
  "executive/deleteExecutiveItem",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteExecutiveApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const executiveSlice = createSlice({
  name: "executive",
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
      .addCase(fetchExecutiveItems.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchExecutiveItems.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchExecutiveItems.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createExecutiveItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(createExecutiveItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createExecutiveItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateExecutiveItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateExecutiveItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateExecutiveItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteExecutiveItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteExecutiveItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteExecutiveItem.rejected, (state) => {
        state.saving = false;
      });
  },
});

export default executiveSlice.reducer;
