import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchSiteSettingsApi,
  updateSiteSettingsApi,
} from "./siteSettings.service";

export const fetchSiteSettings = createAsyncThunk(
  "siteSettings/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchSiteSettingsApi();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const saveSiteSettings = createAsyncThunk(
  "siteSettings/save",
  async (data, { rejectWithValue }) => {
    try {
      return await updateSiteSettingsApi(data);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const siteSettingsSlice = createSlice({
  name: "siteSettings",
  initialState: {
    data: null, // null = not loaded yet
    status: "idle",
    saving: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSiteSettings.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchSiteSettings.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchSiteSettings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(saveSiteSettings.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveSiteSettings.fulfilled, (state, action) => {
        state.saving = false;
        state.data = action.payload;
      })
      .addCase(saveSiteSettings.rejected, (state) => {
        state.saving = false;
      });
  },
});

export default siteSettingsSlice.reducer;
