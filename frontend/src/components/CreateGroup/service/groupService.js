// src/GroupCreation/Service/groupService.js
import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api/groups/";

export const createGroup = async (bookId, payload, token) => {
  const response = await axios.post(`${BASE_URL}book/${bookId}/`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const getGroups = async (token) => {
  const response = await axios.get(BASE_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const fetchGroupNotifications = async (token) => {
  const response = await axios.get("http://127.0.0.1:8000/api/notifications/", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};
