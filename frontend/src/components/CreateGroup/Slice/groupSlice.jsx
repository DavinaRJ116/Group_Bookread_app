// src/GroupCreation/Slice/groupSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { createGroup, getGroups } from "../service/groupService";

export const fetchGroups = createAsyncThunk("groups/fetch", async (token) => {
  return await getGroups(token);
});

export const addGroup = createAsyncThunk(
  "groups/add",
  async ({ bookId, payload, token }) => {
    return await createGroup(bookId, payload, token);
  }
);

const groupSlice = createSlice({
  name: "groups",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroups.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(addGroup.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default groupSlice.reducer;
