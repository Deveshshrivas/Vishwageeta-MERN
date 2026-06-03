import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchNewsApi,
  createNewsApi,
  updateNewsApi,
  deleteNewsApi,
} from "./news.service";

export const fetchNewsItems = createAsyncThunk(
  "news/fetchNewsItems",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchNewsApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createNewsItem = createAsyncThunk(
  "news/createNewsItem",
  async (formData, { rejectWithValue }) => {
    try {
      return await createNewsApi(formData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateNewsItem = createAsyncThunk(
  "news/updateNewsItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateNewsApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteNewsItem = createAsyncThunk(
  "news/deleteNewsItem",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteNewsApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const newsSlice = createSlice({
  name: "news",
  initialState: {
    items: [],
    total: 0,
    status: "idle",
    saving: false,
    error: null,
  },
  reducers: {
    resetNews(state) {
      state.items = [];
      state.total = 0;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNewsItems.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchNewsItems.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchNewsItems.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createNewsItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(createNewsItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createNewsItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateNewsItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateNewsItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateNewsItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteNewsItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteNewsItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteNewsItem.rejected, (state) => {
        state.saving = false;
      });
  },
});

export const { resetNews } = newsSlice.actions;
export default newsSlice.reducer;
