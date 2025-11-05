import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Box, Typography, Button, CircularProgress, CardMedia, Paper } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { fetchBookById, clearSelectedBook } from "../reducer/bookSlice";

const BookDescription = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { selectedBook: book, loading, error } = useSelector((state) => state.books);

  const [groups, setGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const token = localStorage.getItem("token");

  // Fetch book details
  useEffect(() => {
    dispatch(fetchBookById(bookId));
    return () => dispatch(clearSelectedBook());
  }, [bookId, dispatch]);

  // Fetch groups for this book
  const fetchGroups = async () => {
    try {
      setLoadingGroups(true);
      const res = await axios.get(`http://127.0.0.1:8000/api/groups/book/${bookId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGroups(res.data);
    } catch (err) {
      console.error("Error fetching groups:", err);
    } finally {
      setLoadingGroups(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [bookId]);

  // Refresh if navigated after creating a group
  useEffect(() => {
    if (location.state?.refreshGroups) {
      fetchGroups();
    }
  }, [location.state]);

  const handleJoinGroup = async (groupId) => {
    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/api/groups/join/${groupId}/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setGroups(prev => prev.map(g => g.id === groupId ? res.data : g));
    } catch (err) {
      console.error("Failed to join group:", err);
      alert(err.response?.data?.error || "Failed to join group");
    }
  };

  if (loading) return <CircularProgress sx={{ display: "block", mx: "auto", mt: 10 }} />;
  if (error) return <Typography color="error">{error}</Typography>;
  if (!book) return null;

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 5, p: 3, backgroundColor: "#fff", borderRadius: 3, boxShadow: 3 }}>
      <Typography variant="h4" fontWeight="bold" mb={2}>{book.title}</Typography>
      {book.image && <CardMedia component="img" height="300" image={`http://127.0.0.1:8000${book.image}`} alt={book.title} sx={{ borderRadius: 2, mb: 3 }} />}
      <Typography variant="h6" sx={{ color: "#555" }}>Author: {book.author}</Typography>
      <Typography variant="subtitle1" sx={{ color: "#777", mt: 1 }}>Genre: {book.genre}</Typography>
      <Typography variant="body1" sx={{ mt: 3, color: "#444" }}>{book.description}</Typography>

      <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 4 }}>
        <Button variant="contained" sx={{ backgroundColor: "#22E4AC" }} onClick={() => navigate("/groups", { state: { book } })}>
          Create Group
        </Button>
      </Box>

      {/* Groups Section */}
      <Box sx={{ mt: 5 }}>
        <Typography variant="h5" fontWeight="bold" mb={2}>Groups for this book</Typography>

        {loadingGroups ? (
          <CircularProgress />
        ) : groups.length === 0 ? (
          <Typography>No groups created yet.</Typography>
        ) : groups.map((group) => {
          const username = localStorage.getItem("username");
          const isMember = group.members.some(m => m.username === username);
          const full = group.members.length >= 20;

          return (
            <Paper key={group.id} sx={{ p: 2, mb: 2 }}>
              <Typography fontWeight="bold">{group.name}</Typography>
              <Typography variant="body2">Members: {group.members.length}/20</Typography>
              <Button variant="contained" sx={{ mt: 1 }} disabled={isMember || full} onClick={() => handleJoinGroup(group.id)}>
                {isMember ? "Joined" : full ? "Full" : "Join"}
              </Button>
            </Paper>
          );
        })}
      </Box>
    </Box>
  );
};

export default BookDescription;
