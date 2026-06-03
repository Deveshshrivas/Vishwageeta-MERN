import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchGalleryApi,
  createGalleryApi,
  updateGalleryApi,
  deleteGalleryApi,
} from "./gallery.service";

export const fetchGalleryItems = createAsyncThunk(
  "gallery/fetchGalleryItems",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchGalleryApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createGalleryItem = createAsyncThunk(
  "gallery/createGalleryItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await createGalleryApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateGalleryItem = createAsyncThunk(
  "gallery/updateGalleryItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateGalleryApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteGalleryItem = createAsyncThunk(
  "gallery/deleteGalleryItem",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteGalleryApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const gallerySlice = createSlice({
  name: "gallery",
  initialState: {
    items: [],
    total: 0,
    status: "idle", // fetch status
    saving: false, // create/update
    deleting: false, // delete
    error: null,
  },
  reducers: {
    resetGallery(state) {
      state.items = [];
      state.total = 0;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchGalleryItems.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchGalleryItems.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchGalleryItems.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // create
      .addCase(createGalleryItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(createGalleryItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createGalleryItem.rejected, (state) => {
        state.saving = false;
      })
      // update
      .addCase(updateGalleryItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateGalleryItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateGalleryItem.rejected, (state) => {
        state.saving = false;
      })
      // delete
      .addCase(deleteGalleryItem.pending, (state) => {
        state.deleting = true;
      })
      .addCase(deleteGalleryItem.fulfilled, (state) => {
        state.deleting = false;
      })
      .addCase(deleteGalleryItem.rejected, (state) => {
        state.deleting = false;
      });
  },
});

export const { resetGallery } = gallerySlice.actions;
export default gallerySlice.reducer;
