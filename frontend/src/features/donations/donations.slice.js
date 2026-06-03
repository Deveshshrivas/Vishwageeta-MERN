import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchDonationsApi, fetchDonationStatsApi,
  archiveDonationApi, restoreDonationApi,
} from "./donations.service";

export const fetchDonations = createAsyncThunk("donations/fetchDonations",
  async (params, { rejectWithValue }) => {
    try { return await fetchDonationsApi(params); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

export const fetchDonationStats = createAsyncThunk("donations/fetchStats",
  async (_, { rejectWithValue }) => {
    try { return await fetchDonationStatsApi(); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

export const archiveDonation = createAsyncThunk("donations/archive",
  async (id, { rejectWithValue }) => {
    try { return await archiveDonationApi(id); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

export const restoreDonation = createAsyncThunk("donations/restore",
  async (id, { rejectWithValue }) => {
    try { return await restoreDonationApi(id); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

const donationsSlice = createSlice({
  name: "donations",
  initialState: {
    items: [], total: 0, status: "idle", saving: false, error: null,
    stats: { totalAmount: 0, totalCount: 0, monthlyAmount: 0 },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDonations.pending,   (s) => { s.status = "loading"; s.error = null; })
      .addCase(fetchDonations.fulfilled, (s, { payload }) => { s.status = "succeeded"; s.items = payload.items; s.total = payload.total; })
      .addCase(fetchDonations.rejected,  (s, { payload }) => { s.status = "failed"; s.error = payload; })

      .addCase(fetchDonationStats.fulfilled, (s, { payload }) => { s.stats = payload; })

      .addCase(archiveDonation.pending,   (s) => { s.saving = true; })
      .addCase(archiveDonation.fulfilled, (s) => { s.saving = false; })
      .addCase(archiveDonation.rejected,  (s) => { s.saving = false; })

      .addCase(restoreDonation.fulfilled, (s) => { s.saving = false; });
  },
});

export default donationsSlice.reducer;
