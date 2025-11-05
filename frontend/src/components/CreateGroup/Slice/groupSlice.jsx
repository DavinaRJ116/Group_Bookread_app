// src/GroupCreation/Slice/groupSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { createGroup, fetchGroupNotifications } from "../service/groupService";

// Fetch groups
export const fetchGroups = createAsyncThunk("groups/fetch", async (token) => {
  const response = await getGroups(token);
  return response.data;
});

// Add group
export const addGroup = createAsyncThunk(
  "groups/add",
  async ({ bookId, payload, token }) => {
    const response = await createGroup(bookId, payload, token);
    return response.data;
  }
);

// Fetch notifications (for groups)
export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (token) => {
    return await fetchGroupNotifications(token);
  }
);

const groupSlice = createSlice({
  name: "groups",
  initialState: {
    list: [],
    loading: false,
    error: null,
    notifications: [], // Add notifications state here
  },
  extraReducers: (builder) => {
    builder
      // Fetch groups
      .addCase(fetchGroups.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Add group
      .addCase(addGroup.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })

      // Fetch notifications
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload;
      });
  },
});

export default groupSlice.reducer;
