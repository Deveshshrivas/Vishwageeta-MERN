import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchEventsApi,
  fetchHomeEventsApi,
  createEventApi,
  updateEventApi,
  deleteEventApi,
  fetchGeoRegionsApi,
} from "./events.service";

// Home page — latest 4 events
export const fetchEvents = createAsyncThunk(
  "events/fetchEvents",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchHomeEventsApi();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

// Paginated list (admin + public events page)
export const fetchEventItems = createAsyncThunk(
  "events/fetchEventItems",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchEventsApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createEventItem = createAsyncThunk(
  "events/createEventItem",
  async (formData, { rejectWithValue }) => {
    try {
      return await createEventApi(formData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateEventItem = createAsyncThunk(
  "events/updateEventItem",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateEventApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteEventItem = createAsyncThunk(
  "events/deleteEventItem",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteEventApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const fetchGeoRegions = createAsyncThunk(
  "events/fetchGeoRegions",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchGeoRegionsApi();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

const eventsSlice = createSlice({
  name: "events",
  initialState: {
    // home widget
    events: [],
    status: "idle",
    // paginated list
    items: [],
    total: 0,
    listStatus: "idle",
    // geo
    geoRegions: [],
    geoStatus: "idle",
    // mutations
    saving: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // home events
      .addCase(fetchEvents.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.events = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // paginated list
      .addCase(fetchEventItems.pending, (state) => {
        state.listStatus = "loading";
      })
      .addCase(fetchEventItems.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchEventItems.rejected, (state, action) => {
        state.listStatus = "failed";
        state.error = action.payload;
      })
      // geo regions
      .addCase(fetchGeoRegions.pending, (state) => {
        state.geoStatus = "loading";
      })
      .addCase(fetchGeoRegions.fulfilled, (state, action) => {
        state.geoStatus = "succeeded";
        state.geoRegions = action.payload;
      })
      .addCase(fetchGeoRegions.rejected, (state) => {
        state.geoStatus = "failed";
      })
      // create / update / delete
      .addCase(createEventItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(createEventItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createEventItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateEventItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateEventItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateEventItem.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteEventItem.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteEventItem.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteEventItem.rejected, (state) => {
        state.saving = false;
      });
  },
});

export default eventsSlice.reducer;
