import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getNotifications, markNotificationAsRead } from "../service/Notservice";

// Fetch notifications
export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (token) => {
    return await getNotifications(token);
  }
);

// Mark notification as read
export const readNotification = createAsyncThunk(
  "notifications/read",
  async ({ notificationId, token }) => {
    return await markNotificationAsRead(notificationId, token);
  }
);

const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(readNotification.fulfilled, (state, action) => {
        const updatedNotifications = state.list.map((notif) =>
          notif.id === action.payload.id ? { ...notif, is_read: true } : notif
        );
        state.list = updatedNotifications;
      });
  },
});

export default notificationSlice.reducer;
