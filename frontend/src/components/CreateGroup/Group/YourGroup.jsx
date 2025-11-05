import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, CircularProgress } from "@mui/material";
import axios from "axios";

const YourGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/groups/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setGroups(res.data);
      } catch (err) {
        console.error("Failed to fetch your groups:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGroups();
  }, [token]);

  if (loading) return <CircularProgress sx={{ display: "block", mx: "auto", mt: 10 }} />;

  if (!groups.length) return <Typography textAlign="center" mt={5}>You are not part of any groups yet.</Typography>;

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 5 }}>
      <Typography variant="h4" fontWeight="bold" mb={3}>Your Groups</Typography>
      {groups.map((group) => (
        <Paper key={group.id} sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6">{group.name}</Typography>
          <Typography variant="body2">Book: {group.book.title}</Typography>
          <Typography variant="body2">Members: {group.members.length}/20</Typography>
        </Paper>
      ))}
    </Box>
  );
};

export default YourGroups;
