import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchBookById, clearSelectedBook } from "../reducer/bookSlice";
import { useParams } from "react-router-dom";
import { Box, Typography, Button, CircularProgress, CardMedia } from "@mui/material";

const BookDescription = () => {
  const { bookId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedBook, loading, error } = useSelector((state) => state.books);

  useEffect(() => {
    dispatch(fetchBookById(bookId));

    return () => {
      dispatch(clearSelectedBook());
    };
  }, [dispatch, bookId]);

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" textAlign="center" mt={5}>
        {error}
      </Typography>
    );
  }

  if (!selectedBook) return null;

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 5, p: 3, backgroundColor: "#fff", borderRadius: 3, boxShadow: 3 }}>
      <Typography variant="h4" fontWeight="bold" mb={2}>
        {selectedBook.title}
      </Typography>

      {selectedBook.image && (
        <CardMedia
          component="img"
          height="300"
          image={`http://127.0.0.1:8000${selectedBook.image}`}
          alt={selectedBook.title}
          sx={{ borderRadius: 2, mb: 3 }}
        />
      )}

      <Typography variant="h6" sx={{ color: "#555" }}>
        Author: {selectedBook.author}
      </Typography>
      <Typography variant="subtitle1" sx={{ color: "#777", mt: 1 }}>
        Genre: {selectedBook.genre}
      </Typography>

      <Typography variant="body1" sx={{ mt: 3, color: "#444" }}>
        {selectedBook.description}
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 4 }}>
        <Button
  variant="contained"
  sx={{ backgroundColor: "#22E4AC" }}
  onClick={() => navigate("/group", { state: { book: selectedBook } })}
>
  Create Group
</Button>

        <Button variant="outlined" sx={{ color: "#08B3E5", borderColor: "#08B3E5" }}>
          Join Existing Group
        </Button>
      </Box>
    </Box>
  );
};

export default BookDescription;
