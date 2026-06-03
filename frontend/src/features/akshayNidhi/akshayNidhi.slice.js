import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchAkshayNidhiPaymentsApi, fetchAkshayNidhiStatsApi,
  archiveAkshayNidhiPaymentApi, restoreAkshayNidhiPaymentApi,
} from "./akshayNidhi.service";

export const fetchAkshayNidhiPayments = createAsyncThunk("akshayNidhi/fetchPayments",
  async (params, { rejectWithValue }) => {
    try { return await fetchAkshayNidhiPaymentsApi(params); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

export const fetchAkshayNidhiStats = createAsyncThunk("akshayNidhi/fetchStats",
  async (_, { rejectWithValue }) => {
    try { return await fetchAkshayNidhiStatsApi(); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

export const archiveAkshayNidhiPayment = createAsyncThunk("akshayNidhi/archive",
  async (id, { rejectWithValue }) => {
    try { return await archiveAkshayNidhiPaymentApi(id); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

export const restoreAkshayNidhiPayment = createAsyncThunk("akshayNidhi/restore",
  async (id, { rejectWithValue }) => {
    try { return await restoreAkshayNidhiPaymentApi(id); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  });

const akshayNidhiSlice = createSlice({
  name: "akshayNidhi",
  initialState: {
    items: [], total: 0, status: "idle", saving: false, error: null,
    stats: { totalAmount: 0, totalCount: 0, monthlyAmount: 0 },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAkshayNidhiPayments.pending,   (s) => { s.status = "loading"; s.error = null; })
      .addCase(fetchAkshayNidhiPayments.fulfilled, (s, { payload }) => { s.status = "succeeded"; s.items = payload.items; s.total = payload.total; })
      .addCase(fetchAkshayNidhiPayments.rejected,  (s, { payload }) => { s.status = "failed"; s.error = payload; })

      .addCase(fetchAkshayNidhiStats.fulfilled, (s, { payload }) => { s.stats = payload; })

      .addCase(archiveAkshayNidhiPayment.pending,   (s) => { s.saving = true; })
      .addCase(archiveAkshayNidhiPayment.fulfilled, (s) => { s.saving = false; })
      .addCase(archiveAkshayNidhiPayment.rejected,  (s) => { s.saving = false; })

      .addCase(restoreAkshayNidhiPayment.fulfilled, (s) => { s.saving = false; });
  },
});

export default akshayNidhiSlice.reducer;
