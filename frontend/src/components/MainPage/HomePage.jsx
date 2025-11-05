import { useEffect, useState } from "react";
import axios from "axios";
import { Box } from "@mui/material";
import { useNavigate } from "react-router";

import Header from "../MainPage/Header";
import BookSearchSection from "../MainPage/BookSearchSection";
import Footer from "../MainPage/Footer";

const HomePage = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [books, setBooks] = useState([]);
    const [filteredBooks, setFilteredBooks] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [anchorEl, setAnchorEl] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedGenre, setSelectedGenre] = useState("");

    // ✅ load username
    useEffect(() => {
        const storedUsername = localStorage.getItem("username");
        if (!storedUsername) navigate("/");
        setUsername(storedUsername);
    }, []);

    // ✅ fetch everything
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("accessToken");
                const headers = { Authorization: `Bearer ${token}` };

                const booksResponse = await axios.get("http://localhost:8000/api/books/", { headers });
                setBooks(booksResponse.data);
                setFilteredBooks(booksResponse.data);

                const notiResponse = await axios.get("http://localhost:8000/api/chapter-deadline-notifications/", { headers });
                setNotifications(notiResponse.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    // ✅ logout
    const handleLogout = () => {
        localStorage.clear();
        navigate("/");
    };

    // ✅ notification menu handlers
    const handleNotificationClick = (e) => setAnchorEl(e.currentTarget);
    const handleClose = () => setAnchorEl(null);

    // ✅ search filter
    const handleSearch = (e) => {
        const value = e.target.value.toLowerCase();
        setSearchTerm(value);
        const filtered = books.filter(
            (b) =>
                b.title.toLowerCase().includes(value) ||
                b.author.toLowerCase().includes(value)
        );
        setFilteredBooks(filtered);
        setSelectedGenre("");
    };

    // ✅ genre filter
    const handleGenreChange = (e) => {
        const genre = e.target.value;
        setSelectedGenre(genre);
        setSearchTerm(genre);
        if (!genre) setFilteredBooks(books);
        else {
            setFilteredBooks(books.filter((b) => b.genre.toLowerCase() === genre.toLowerCase()));
        }
    };

    const genres = [...new Set(books.map((b) => b.genre))];

    return (
        <Box
            sx={{
                minHeight: "100vh",
                background: "linear-gradient(135deg, #08B3E5 30%, #22E4AC 90%)",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
            }}
        >
            {/* ✅ Header */}
            <Header
                username={username}
                notifications={notifications}
                anchorEl={anchorEl}
                handleNotificationClick={handleNotificationClick}
                handleClose={handleClose}
                handleLogout={handleLogout}
            />

            {/* ✅ Main Book Search Section */}
            <BookSearchSection
                searchTerm={searchTerm}
                handleSearch={handleSearch}
                selectedGenre={selectedGenre}
                handleGenreChange={handleGenreChange}
                genres={genres}
                filteredBooks={filteredBooks}
            />

            {/* ✅ Footer */}
            <Footer />
        </Box>
    );
};

export default HomePage;
