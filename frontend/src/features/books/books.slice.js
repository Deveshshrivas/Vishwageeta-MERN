import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchBooksApi,
  fetchBookBySlugApi,
  createBookApi,
  updateBookApi,
  toggleBookApi,
  deleteBookApi,
} from "./books.service";

export const fetchBooks = createAsyncThunk(
  "books/fetchBooks",
  async (params, { rejectWithValue }) => {
    try {
      return await fetchBooksApi(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const fetchBookBySlug = createAsyncThunk(
  "books/fetchBookBySlug",
  async (slug, { rejectWithValue }) => {
    try {
      return await fetchBookBySlugApi(slug);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const createBook = createAsyncThunk(
  "books/createBook",
  async (formData, { rejectWithValue }) => {
    try {
      return await createBookApi(formData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const updateBook = createAsyncThunk(
  "books/updateBook",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateBookApi(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const toggleBook = createAsyncThunk(
  "books/toggleBook",
  async (slug, { rejectWithValue }) => {
    try {
      return await toggleBookApi(slug);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

export const deleteBook = createAsyncThunk(
  "books/deleteBook",
  async (slug, { rejectWithValue }) => {
    try {
      return await deleteBookApi(slug);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  },
);

const booksSlice = createSlice({
  name: "books",
  initialState: {
    items: [],
    total: 0,
    status: "idle",
    saving: false,
    error: null,
    currentBook: null,
    currentBookStatus: "idle",
  },
  reducers: {
    clearCurrentBook(state) {
      state.currentBook = null;
      state.currentBookStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchBookBySlug.pending, (state) => {
        state.currentBookStatus = "loading";
        state.currentBook = null;
      })
      .addCase(fetchBookBySlug.fulfilled, (state, action) => {
        state.currentBookStatus = "succeeded";
        state.currentBook = action.payload;
      })
      .addCase(fetchBookBySlug.rejected, (state) => {
        state.currentBookStatus = "failed";
      })
      .addCase(createBook.pending, (state) => {
        state.saving = true;
      })
      .addCase(createBook.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createBook.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateBook.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateBook.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateBook.rejected, (state) => {
        state.saving = false;
      })
      .addCase(toggleBook.pending, (state) => {
        state.saving = true;
      })
      .addCase(toggleBook.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(toggleBook.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteBook.pending, (state) => {
        state.saving = true;
      })
      .addCase(deleteBook.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(deleteBook.rejected, (state) => {
        state.saving = false;
      });
  },
});

export const { clearCurrentBook } = booksSlice.actions;
export default booksSlice.reducer;
