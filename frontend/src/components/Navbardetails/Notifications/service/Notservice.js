import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api/notifications/";

export const getNotifications = async (token) => {
  const response = await axios.get(BASE_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const markNotificationAsRead = async (notificationId, token) => {
  const response = await axios.patch(
    `${BASE_URL}${notificationId}/`,
    { is_read: true },
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
};
