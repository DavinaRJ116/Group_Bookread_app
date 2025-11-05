import { useNavigate } from "react-router-dom";
import { Box, TextField, InputAdornment, Select, MenuItem, Grid, Card, CardContent, Typography, Button } from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";

const BookSearchSection = ({
  searchTerm,
  handleSearch,
  selectedGenre,
  handleGenreChange,
  genres,
  filteredBooks
}) => {
  const navigate = useNavigate();

  const handleViewBook = (bookId) => {
    navigate(`/book/${bookId}`); // navigate to book details page
  };

  return (
    <>
      <Box
        sx={{
          mt: 5,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          px: 2,
        }}
      >
        <TextField
          placeholder="Search by title or author..."
          value={searchTerm}
          onChange={handleSearch}
          sx={{
            width: 350,
            backgroundColor: "#fff",
            borderRadius: 2,
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "#08B3E5" }} />
              </InputAdornment>
            ),
          }}
        />

        <Select
          value={selectedGenre}
          onChange={handleGenreChange}
          displayEmpty
          sx={{
            width: 200,
            backgroundColor: "#fff",
            borderRadius: 2,
          }}
        >
          <MenuItem value="">
            <em>All Genres</em>
          </MenuItem>
          {genres.map((genre, index) => (
            <MenuItem key={index} value={genre}>
              {genre}
            </MenuItem>
          ))}
        </Select>
      </Box>

      <Grid container spacing={3} justifyContent="center" sx={{ mt: 3, px: 3, pb: 6 }}>
        {filteredBooks.map((book) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={book.id}>
            <Card sx={{ borderRadius: 3, boxShadow: 4, textAlign: "center", p: 2 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, color: "#333" }}>
                  {book.title}
                </Typography>
                <Typography variant="body2" sx={{ color: "#666", mb: 2 }}>
                  {book.genre}
                </Typography>
                <Button
                  variant="contained"
                  sx={{
                    backgroundColor: "#08B3E5",
                    textTransform: "none",
                    borderRadius: 2,
                    "&:hover": { backgroundColor: "#069bc6" },
                  }}
                  onClick={() => handleViewBook(book.id)}
                >
                  View
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
  );
};

export default BookSearchSection;
