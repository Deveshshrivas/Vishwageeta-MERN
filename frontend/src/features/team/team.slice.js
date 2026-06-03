import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchTeamApi,
  createTeamMemberApi,
  updateTeamMemberApi,
  deleteTeamMemberApi,
} from "./team.service";

export const fetchTeamItems = createAsyncThunk(
  "team/fetchTeamItems",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchTeamApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createTeamMember = createAsyncThunk(
  "team/createTeamMember",
  async (data, { rejectWithValue }) => {
    try {
      return await createTeamMemberApi(data);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateTeamMember = createAsyncThunk(
  "team/updateTeamMember",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateTeamMemberApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteTeamMember = createAsyncThunk(
  "team/deleteTeamMember",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteTeamMemberApi(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const teamSlice = createSlice({
  name: "team",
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
      .addCase(fetchTeamItems.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTeamItems.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchTeamItems.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createTeamMember.pending, (state) => {
        state.saving = true;
      })
      .addCase(createTeamMember.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createTeamMember.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateTeamMember.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateTeamMember.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateTeamMember.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteTeamMember.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteTeamMember.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteTeamMember.rejected, (state) => {
        state.saving = false;
      });
  },
});

export default teamSlice.reducer;
