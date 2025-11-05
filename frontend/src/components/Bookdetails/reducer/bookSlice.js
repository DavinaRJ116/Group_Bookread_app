// components/Bookdetails/reducer/bookSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import bookService from "../service/bookService";

export const fetchBooks = createAsyncThunk(
  "books/fetchBooks",
  async (_, thunkAPI) => {
    try {
      const token = localStorage.getItem("accessToken");
      return await bookService.getBooks(token);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || "Failed to fetch books");
    }
  }
);

export const fetchBookById = createAsyncThunk(
  "books/fetchBookById",
  async (bookId, thunkAPI) => {
    try {
      const token = localStorage.getItem("accessToken");
      return await bookService.getBookById(bookId, token);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || "Failed to fetch book details");
    }
  }
);

const bookSlice = createSlice({
  name: "books",
  initialState: {
    list: [],
    selectedBook: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedBook: (state) => {
      state.selectedBook = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all books
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch book by ID
      .addCase(fetchBookById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedBook = action.payload;
      })
      .addCase(fetchBookById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSelectedBook } = bookSlice.actions;
export default bookSlice.reducer;
