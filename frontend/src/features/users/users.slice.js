import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchUsersApi,
  createUserApi,
  updateUserApi,
  toggleUserStatusApi,
  deleteUserApi,
} from "./users.service";

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (params, { rejectWithValue }) => {
    try { return await fetchUsersApi(params); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  },
);

export const createUser = createAsyncThunk(
  "users/createUser",
  async (payload, { rejectWithValue }) => {
    try { return await createUserApi(payload); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  },
);

export const updateUser = createAsyncThunk(
  "users/updateUser",
  async (payload, { rejectWithValue }) => {
    try { return await updateUserApi(payload); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  },
);

export const toggleUserStatus = createAsyncThunk(
  "users/toggleUserStatus",
  async (id, { rejectWithValue }) => {
    try { return await toggleUserStatusApi(id); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  },
);

export const deleteUser = createAsyncThunk(
  "users/deleteUser",
  async (id, { rejectWithValue }) => {
    try { return await deleteUserApi(id); }
    catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
  },
);

const usersSlice = createSlice({
  name: "users",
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
      .addCase(fetchUsers.pending,    (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchUsers.fulfilled,  (state, { payload }) => { state.status = "succeeded"; state.items = payload.items; state.total = payload.total; })
      .addCase(fetchUsers.rejected,   (state, { payload }) => { state.status = "failed"; state.error = payload; })

      .addCase(createUser.pending,    (state) => { state.saving = true; })
      .addCase(createUser.fulfilled,  (state, { payload }) => { state.saving = false; state.items.unshift(payload); state.total += 1; })
      .addCase(createUser.rejected,   (state) => { state.saving = false; })

      .addCase(updateUser.pending,    (state) => { state.saving = true; })
      .addCase(updateUser.fulfilled,  (state, { payload }) => { state.saving = false; const i = state.items.findIndex(u => u.id === payload.id); if (i !== -1) state.items[i] = payload; })
      .addCase(updateUser.rejected,   (state) => { state.saving = false; })

      .addCase(toggleUserStatus.fulfilled, (state, { payload }) => { const i = state.items.findIndex(u => u.id === payload.id); if (i !== -1) state.items[i] = payload; })

      .addCase(deleteUser.pending,    (state) => { state.saving = true; })
      .addCase(deleteUser.fulfilled,  (state, { payload: id }) => { state.saving = false; state.items = state.items.filter(u => u.id !== id); state.total -= 1; })
      .addCase(deleteUser.rejected,   (state) => { state.saving = false; });
  },
});

export default usersSlice.reducer;
