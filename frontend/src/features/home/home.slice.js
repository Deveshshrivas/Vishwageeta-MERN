import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchHomeContentApi, saveSectionApi } from "./home.service";

export const fetchHomeContent = createAsyncThunk(
  "home/fetchHomeContent",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchHomeContentApi();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const saveSection = createAsyncThunk(
  "home/saveSection",
  async ({ section, payload }, { rejectWithValue }) => {
    try {
      return await saveSectionApi(section, payload);
    } catch (err) {
      return rejectWithValue({ section, message: err.message });
    }
  },
);

const SECTION_DEFAULTS = {
  slider: { slides: [] },
  ticker: { items: [] },
  faq: {
    title: "Frequently Asked Questions",
    subtitle:
      "Find answers to common questions about our programs and activities.",
    items: [],
  },
};

const homeSlice = createSlice({
  name: "home",
  initialState: {
    data: { ...SECTION_DEFAULTS },
    status: "idle", // fetch status
    savingSection: {}, // { [section]: true/false }
    error: null,
  },
  reducers: {
    // Optimistic local edits before saving
    updateLocalSection(state, action) {
      const { section, value } = action.payload;
      state.data[section] = value;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchHomeContent.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchHomeContent.fulfilled, (state, action) => {
        state.status = "succeeded";
        // merge with defaults so all sections always exist
        state.data = { ...SECTION_DEFAULTS, ...action.payload };
      })
      .addCase(fetchHomeContent.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // save
      .addCase(saveSection.pending, (state, action) => {
        state.savingSection[action.meta.arg.section] = true;
      })
      .addCase(saveSection.fulfilled, (state, action) => {
        const { section, data } = action.payload;
        state.savingSection[section] = false;
        if (data) state.data[section] = data;
      })
      .addCase(saveSection.rejected, (state, action) => {
        state.savingSection[action.payload.section] = false;
      });
  },
});

export const { updateLocalSection } = homeSlice.actions;
export default homeSlice.reducer;
