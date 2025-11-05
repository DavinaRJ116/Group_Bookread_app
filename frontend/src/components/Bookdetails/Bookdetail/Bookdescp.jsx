import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Typography, Button, CircularProgress, CardMedia } from "@mui/material";
import { useDispatch } from "react-redux";
import { fetchBookById } from "../reducer/bookSlice";
import axios from "axios";

const BookDescription = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [groupLoading, setGroupLoading] = useState(false);

  useEffect(() => {
    const loadBook = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("accessToken");
        const response = await axios.get(`http://127.0.0.1:8000/api/books/${bookId}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBook(response.data);
      } catch (err) {
        console.error("Error fetching book:", err);
        setError("Failed to fetch book details.");
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [bookId]);

  const handleCreateGroup = async () => {
    if (!book) return;
    setGroupLoading(true);
    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.post(
        `http://127.0.0.1:8000/api/groups/create-or-join/${book.id}/`,
        { name: `${book.title} Group` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Group created/joined:", response.data);
      navigate("/groups"); // redirect to groups page
    } catch (err) {
      console.error("Failed to create/join group:", err);
      setError("Failed to create/join group.");
    } finally {
      setGroupLoading(false);
    }
  };

  if (loading) return <Box sx={{ textAlign: "center", mt: 10 }}><CircularProgress /></Box>;
  if (error) return <Typography color="error" textAlign="center" mt={5}>{error}</Typography>;
  if (!book) return null;

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 5, p: 3, backgroundColor: "#fff", borderRadius: 3, boxShadow: 3 }}>
      <Typography variant="h4" fontWeight="bold" mb={2}>{book.title}</Typography>

      {book.image && (
        <CardMedia
          component="img"
          height="300"
          image={`http://127.0.0.1:8000${book.image}`}
          alt={book.title}
          sx={{ borderRadius: 2, mb: 3 }}
        />
      )}

      <Typography variant="h6" sx={{ color: "#555" }}>Author: {book.author}</Typography>
      <Typography variant="subtitle1" sx={{ color: "#777", mt: 1 }}>Genre: {book.genre}</Typography>

      <Typography variant="body1" sx={{ mt: 3, color: "#444" }}>{book.description}</Typography>

      <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 4 }}>
        <Button
          variant="contained"
          sx={{ backgroundColor: "#22E4AC" }}
          onClick={handleCreateGroup}
          disabled={groupLoading}
        >
          {groupLoading ? <CircularProgress size={24} /> : "Create Group"}
        </Button>

        <Button
          variant="outlined"
          sx={{ color: "#08B3E5", borderColor: "#08B3E5" }}
          onClick={() => navigate("/groups")}
        >
          Join Existing Group
        </Button>
      </Box>
    </Box>
  );
};

export default BookDescription;
