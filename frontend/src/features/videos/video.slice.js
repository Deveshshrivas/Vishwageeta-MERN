import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchVideosApi,
  createVideoApi,
  updateVideoApi,
  deleteVideoApi,
} from "./video.service";

export const fetchVideoItems = createAsyncThunk(
  "videos/fetchVideoItems",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchVideosApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createVideoItem = createAsyncThunk(
  "videos/createVideoItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await createVideoApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateVideoItem = createAsyncThunk(
  "videos/updateVideoItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateVideoApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteVideoItem = createAsyncThunk(
  "videos/deleteVideoItem",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteVideoApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const videoSlice = createSlice({
  name: "videos",
  initialState: {
    items: [],
    total: 0,
    status: "idle",
    saving: false,
    error: null,
  },
  reducers: {
    resetVideos(state) {
      state.items = [];
      state.total = 0;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVideoItems.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchVideoItems.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchVideoItems.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createVideoItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(createVideoItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createVideoItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateVideoItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateVideoItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateVideoItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteVideoItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteVideoItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteVideoItem.rejected, (state) => {
        state.saving = false;
      });
  },
});

export const { resetVideos } = videoSlice.actions;
export default videoSlice.reducer;
