import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Box, List, ListItem, ListItemText, Badge, IconButton } from "@mui/material";
import { Notifications } from "@mui/icons-material";
import { fetchNotifications, readNotification } from "../reducer/NotSlice";

const NotificationDropdown = ({ token }) => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.notifications);

  // Fetch notifications on component mount
  useEffect(() => {
    if (token) {
      dispatch(fetchNotifications(token));
    }
  }, [token, dispatch]);

  // Handle notification click (mark as read)
  const handleNotificationClick = (id) => {
    dispatch(readNotification({ notificationId: id, token }));
  };

  if (loading) return <div>Loading notifications...</div>;

  return (
    <Box sx={{ width: 300, maxHeight: 400, overflowY: "auto" }}>
      <List>
        {list.map((notification) => (
          <ListItem
            key={notification.id}
            button
            onClick={() => handleNotificationClick(notification.id)}
            sx={{
              backgroundColor: notification.is_read ? "#f0f0f0" : "#e8f5e9",
            }}
          >
            <ListItemText
              primary={notification.message}
              secondary={`Received: ${new Date(notification.created_at).toLocaleString()}`}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

const Navbar = ({ token }) => {
  const { list } = useSelector((state) => state.notifications);
  return (
    <Box sx={{ position: "relative" }}>
      <IconButton color="primary">
        <Badge badgeContent={list.filter((notif) => !notif.is_read).length} color="error">
          <Notifications />
        </Badge>
      </IconButton>
      <NotificationDropdown token={token} />
    </Box>
  );
};

export default Navbar;
