import { configureStore } from "@reduxjs/toolkit";
import bookReducer from "../components/Bookdetails/reducer/bookSlice";
import groupReducer from "../components/CreateGroup/Slice/groupSlice";
import notificationReducer from "../components/Navbardetails/Notifications/reducer/NotSlice"

const store = configureStore({
  reducer: {
    books: bookReducer,
    groups: groupReducer,
    notifications: notificationReducer,
  },
});

export default store;
