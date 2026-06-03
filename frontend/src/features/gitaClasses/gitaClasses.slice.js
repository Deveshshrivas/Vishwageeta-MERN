import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchGitaClassesApi,
  createGitaClassApi,
  updateGitaClassApi,
  deleteGitaClassApi,
} from "./gitaClasses.service";

export const fetchGitaClasses = createAsyncThunk(
  "gitaClasses/fetch",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchGitaClassesApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createGitaClass = createAsyncThunk(
  "gitaClasses/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await createGitaClassApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateGitaClass = createAsyncThunk(
  "gitaClasses/update",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateGitaClassApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteGitaClass = createAsyncThunk(
  "gitaClasses/delete",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteGitaClassApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const gitaClassesSlice = createSlice({
  name: "gitaClasses",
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
      .addCase(fetchGitaClasses.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchGitaClasses.fulfilled, (state, { payload }) => {
        state.status = "succeeded";
        state.items = payload.items;
        state.total = payload.total;
      })
      .addCase(fetchGitaClasses.rejected, (state, { payload }) => {
        state.status = "failed";
        state.error = payload;
      })
      .addCase(createGitaClass.pending, (state) => {
        state.saving = true;
      })
      .addCase(createGitaClass.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createGitaClass.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateGitaClass.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateGitaClass.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateGitaClass.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteGitaClass.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteGitaClass.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteGitaClass.rejected, (state) => {
        state.saving = false;
      });
  },
});

export default gitaClassesSlice.reducer;
